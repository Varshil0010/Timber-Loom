import 'server-only';
import { getPool } from '@/lib/db';
import type { InquiryStatus } from '@/lib/inquiry-statuses';

export interface InquiryFilters { search: string; status?: InquiryStatus; dateFrom?: string; dateTo?: string }
export interface InquiryListItem {
  id: number; inquiryNumber: string; inquiryType: string; customerName: string; customerEmail: string;
  contactNumber: string; comments: string | null; status: InquiryStatus; createdAt: Date | string;
  firstContactedAt: Date | string | null; repeatCustomer: boolean; itemCount: number;
}
export interface InquiryDetail extends Omit<InquiryListItem, 'itemCount' | 'repeatCustomer'> {
  privateNotes: string | null;
  items: Array<{ id: number; productId: number; title: string | null; sku: string | null; imageRef: string | null; quantity: number }>;
}

const pageSize = 25 as const;
const inquiryStatusKeys: InquiryStatus[] = ['New', 'Contacted', 'Closed - Purchased', 'Closed - Not Purchased'];

function addFilters(request: ReturnType<Awaited<ReturnType<typeof getPool>>['request']>, filters: InquiryFilters, includeStatus = true) {
  const conditions: string[] = [];
  if (filters.search) {
    request.input('search', `%${filters.search}%`);
    conditions.push('(i.inquiryNumber LIKE @search OR CONVERT(NVARCHAR(20),i.id) LIKE @search OR i.customerName LIKE @search OR i.customerEmail LIKE @search OR i.contactNumber LIKE @search)');
  }
  if (includeStatus && filters.status) {
    request.input('status', filters.status);
    conditions.push('i.status=@status');
  }
  if (filters.dateFrom) {
    request.input('dateFrom', new Date(`${filters.dateFrom}T00:00:00.000Z`));
    conditions.push('i.createdAt>=DATEADD(MINUTE,-330,@dateFrom)');
  }
  if (filters.dateTo) {
    const until = new Date(`${filters.dateTo}T00:00:00.000Z`);
    until.setUTCDate(until.getUTCDate() + 1);
    request.input('dateUntil', until);
    conditions.push('i.createdAt<DATEADD(MINUTE,-330,@dateUntil)');
  }
  return conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
}

export async function getInquiriesPage(filters: InquiryFilters, requestedPage: number) {
  const pool = await getPool();
  const requestPage = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const countRequest = pool.request();
  const whereSql = addFilters(countRequest, filters);
  const countResult = await countRequest.query(`SELECT COUNT_BIG(1) AS totalCount FROM dbo.Inquiries i ${whereSql}`);
  const totalCount = Number((countResult.recordset[0] as { totalCount: number | string }).totalCount);
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));
  const page = Math.min(requestPage, pageCount);
  const dataRequest = pool.request();
  addFilters(dataRequest, filters);
  const result = await dataRequest.input('offset', (page - 1) * pageSize).input('pageSize', pageSize).query(`
    SELECT i.id,i.inquiryNumber,i.inquiryType,i.customerName,i.customerEmail,i.contactNumber,i.comments,i.status,i.createdAt,i.firstContactedAt,
      CONVERT(BIT,CASE WHEN (SELECT COUNT_BIG(1) FROM dbo.Inquiries repeat WHERE LOWER(repeat.customerEmail)=LOWER(i.customerEmail))>1 THEN 1 ELSE 0 END) AS repeatCustomer,
      (SELECT COUNT_BIG(1) FROM dbo.InquiryItems ii WHERE ii.inquiryId=i.id) AS itemCount
    FROM dbo.Inquiries i ${whereSql}
    ORDER BY i.createdAt DESC, i.id DESC
    OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
  `);
  return { inquiries: result.recordset as InquiryListItem[], totalCount, page, pageCount, pageSize };
}

export async function getInquiryOverview(filters: InquiryFilters) {
  const pool = await getPool();
  const statusRequest = pool.request();
  const whereSql = addFilters(statusRequest, filters, false);
  const [statusResult, metricsResult] = await Promise.all([
    statusRequest.query(`SELECT i.status,COUNT_BIG(1) AS total FROM dbo.Inquiries i ${whereSql} GROUP BY i.status`),
    pool.request().query(`
      SELECT COUNT_BIG(1) AS total,
        SUM(CASE WHEN status=N'New' THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS awaiting,
        SUM(CASE WHEN status=N'Contacted' THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS contacted,
        SUM(CASE WHEN firstContactedAt IS NOT NULL THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS replied,
        SUM(CASE WHEN firstContactedAt IS NOT NULL AND DATEDIFF(SECOND,createdAt,firstContactedAt)<=14400 THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS withinTarget,
        AVG(CASE WHEN firstContactedAt IS NOT NULL THEN CONVERT(FLOAT,DATEDIFF(SECOND,createdAt,firstContactedAt)) END) AS averageSeconds
      FROM dbo.Inquiries WHERE createdAt>=DATEADD(DAY,-7,SYSUTCDATETIME())
    `),
  ]);
  const counts = Object.fromEntries(inquiryStatusKeys.map(status => [status, 0])) as Record<InquiryStatus, number>;
  for (const row of statusResult.recordset as Array<{ status: InquiryStatus; total: number | string }>) counts[row.status] = Number(row.total);
  const row = metricsResult.recordset[0] as Record<string, number | string | null>;
  const replied = Number(row.replied ?? 0);
  return {
    counts,
    metrics: {
      total: Number(row.total ?? 0), awaiting: Number(row.awaiting ?? 0), contacted: Number(row.contacted ?? 0),
      withinTargetPercent: replied ? Math.round(Number(row.withinTarget ?? 0) / replied * 100) : null,
      averageSeconds: replied ? Number(row.averageSeconds) : null,
    },
  };
}

export async function getInquiryDetail(id: number): Promise<InquiryDetail | null> {
  const pool = await getPool();
  const result = await pool.request().input('id', id).query(`
    SELECT i.id,i.inquiryNumber,i.inquiryType,i.customerName,i.customerEmail,i.contactNumber,i.comments,i.status,i.privateNotes,i.createdAt,i.firstContactedAt,
      ii.id AS itemRowId,ii.productId,ii.quantity,p.title,p.sku,p.imageRef
    FROM dbo.Inquiries i
    LEFT JOIN dbo.InquiryItems ii ON ii.inquiryId=i.id
    LEFT JOIN dbo.Products p ON p.id=ii.productId
    WHERE i.id=@id
    ORDER BY ii.id
  `);
  if (!result.recordset.length) return null;
  const first = result.recordset[0] as Record<string, unknown>;
  return {
    id: Number(first.id), inquiryNumber: String(first.inquiryNumber), inquiryType: String(first.inquiryType),
    customerName: String(first.customerName), customerEmail: String(first.customerEmail), contactNumber: String(first.contactNumber),
    comments: first.comments === null ? null : String(first.comments), status: first.status as InquiryStatus,
    privateNotes: first.privateNotes === null ? null : String(first.privateNotes), createdAt: first.createdAt as Date | string,
    firstContactedAt: first.firstContactedAt === null ? null : first.firstContactedAt as Date | string,
    items: result.recordset.flatMap(row => {
      const item = row as Record<string, unknown>;
      if (item.itemRowId === null) return [];
      return [{ id: Number(item.itemRowId), productId: Number(item.productId), title: item.title === null ? null : String(item.title), sku: item.sku === null ? null : String(item.sku), imageRef: item.imageRef === null ? null : String(item.imageRef), quantity: Number(item.quantity) }];
    }),
  };
}

export async function saveInquiryWorkflow(id: number, status: InquiryStatus, privateNotes?: string): Promise<boolean> {
  const request = (await getPool()).request().input('id', id).input('status', status);
  if (privateNotes !== undefined) request.input('privateNotes', privateNotes || null);
  const result = await request.query(`
    UPDATE dbo.Inquiries SET status=@status,
      privateNotes=${privateNotes === undefined ? 'privateNotes' : '@privateNotes'},
      firstContactedAt=CASE WHEN status=N'New' AND @status<>N'New' AND firstContactedAt IS NULL THEN SYSUTCDATETIME() ELSE firstContactedAt END
    WHERE id=@id;
    SELECT @@ROWCOUNT AS affected;
  `);
  return Number((result.recordset[0] as { affected: number }).affected) > 0;
}

export async function markInquiriesContacted(ids: number[]): Promise<number> {
  if (!ids.length) return 0;
  const request = (await getPool()).request();
  const params = ids.map((id, index) => { request.input(`id${index}`, id); return `@id${index}`; });
  const result = await request.query(`UPDATE dbo.Inquiries SET status=N'Contacted',firstContactedAt=COALESCE(firstContactedAt,SYSUTCDATETIME()) WHERE status=N'New' AND id IN (${params.join(',')}); SELECT @@ROWCOUNT AS affected;`);
  return Number((result.recordset[0] as { affected: number }).affected);
}
