import { randomUUID } from 'node:crypto';

import { DB_AVAILABLE, getPool } from '@/lib/db';
import { currentCustomer } from '@/lib/customer-auth';
import { logEvent } from '@/lib/logger';

type InquiryType = 'single' | 'list';
type Field = 'quantity' | 'name' | 'email' | 'contactNumber' | 'comments' | 'items';
interface InquiryItemInput { productId: number; quantity: number }
interface InquiryBody {
  type: InquiryType;
  productId?: number;
  quantity?: number;
  items?: InquiryItemInput[];
  name: string;
  email: string;
  contactNumber: string;
  comments?: string;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validate(body: unknown): { value?: InquiryBody; errors: Partial<Record<Field, string>> } {
  const errors: Partial<Record<Field, string>> = {};
  if (!isObject(body)) return { errors: { name: 'Please submit the inquiry form again.' } };

  const type = body.type;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const contactNumber = typeof body.contactNumber === 'string' ? body.contactNumber.trim() : '';
  const comments = typeof body.comments === 'string' ? body.comments.trim() : '';

  if (type !== 'single' && type !== 'list') errors.items = 'Choose a valid inquiry type.';
  if (!name) errors.name = 'Enter your name.';
  else if (name.length > 120) errors.name = 'Name must be 120 characters or fewer.';
  if (!email) errors.email = 'Enter your email address.';
  else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Enter a valid email address.';
  const phoneDigits = contactNumber.replace(/\D/g, '');
  if (!contactNumber) errors.contactNumber = 'Enter your contact number.';
  else if (contactNumber.length > 30 || !/^\+?[\d\s().-]+$/.test(contactNumber) || phoneDigits.length < 7 || phoneDigits.length > 15) errors.contactNumber = 'Enter a valid contact number.';
  if (body.comments !== undefined && typeof body.comments !== 'string') errors.comments = 'Comments must be text.';
  else if (comments.length > 2000) errors.comments = 'Comments must be 2000 characters or fewer.';

  let normalized: InquiryBody;
  if (type === 'single') {
    const productId = body.productId;
    const quantity = body.quantity;
    if (typeof productId !== 'number' || !Number.isSafeInteger(productId) || productId < 1) errors.items = 'Choose a valid product.';
    if (typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 2_147_483_647) errors.quantity = 'Quantity must be a whole number of 1 or more.';
    normalized = { type, productId: typeof productId === 'number' ? productId : 0, quantity: typeof quantity === 'number' ? quantity : 0, name, email, contactNumber, comments };
  } else {
    const items = body.items;
    if (!Array.isArray(items) || items.length < 1 || items.length > 100) errors.items = 'Add between 1 and 100 products to the inquiry.';
    const safeItems: InquiryItemInput[] = [];
    if (Array.isArray(items)) {
      const seen = new Set<number>();
      for (const item of items) {
        if (!isObject(item) || typeof item.productId !== 'number' || !Number.isSafeInteger(item.productId) || item.productId < 1 || typeof item.quantity !== 'number' || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 2_147_483_647) {
          errors.items = 'Each product needs a valid product ID and quantity of 1 or more.';
          break;
        }
        if (seen.has(item.productId)) {
          errors.items = 'Each product can appear only once in an inquiry.';
          break;
        }
        seen.add(item.productId);
        safeItems.push({ productId: item.productId, quantity: item.quantity });
      }
    }
    normalized = { type: 'list', items: safeItems, name, email, contactNumber, comments };
  }

  return { value: normalized, errors };
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin'); const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try { if (!origin || !host || new URL(origin).host !== host) return Response.json({ error: 'Request rejected.' }, { status: 403 }); } catch { return Response.json({ error: 'Request rejected.' }, { status: 403 }); }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'The inquiry form could not be read.' }, { status: 400 });
  }

  const validation = validate(body);
  if (!validation.value || Object.keys(validation.errors).length > 0) {
    return Response.json({ error: 'Please review the inquiry details.', fieldErrors: validation.errors }, { status: 400 });
  }
  if (!DB_AVAILABLE) return Response.json({ error: 'Inquiry saving is unavailable until SQL Server is connected. Your details are still on this page.' }, { status: 503 });

  const inquiry = validation.value;
  const customer = await currentCustomer();
  const items = inquiry.type === 'single'
    ? [{ productId: inquiry.productId!, quantity: inquiry.quantity! }]
    : inquiry.items!;

  let pool: Awaited<ReturnType<typeof getPool>>;
  try {
    pool = await getPool();
  } catch (error) {
    await logEvent('error', 'inquiry_database_connection_failed', error);
    return Response.json({ error: 'Inquiry saving is unavailable right now. Your details are still on this page.' }, { status: 503 });
  }
  if (!pool) return Response.json({ error: 'Inquiry saving is unavailable until SQL Server is connected. Your details are still on this page.' }, { status: 503 });

  const transaction = pool.transaction();
  try {
    await transaction.begin();
    for (const item of items) {
      const productResult = await transaction.request()
        .input('productId', item.productId)
        .query('SELECT id FROM Products WHERE id = @productId AND isActive = 1');
      if (!productResult.recordset.length) {
        await transaction.rollback();
        return Response.json({ error: 'A selected product is no longer available. Your details are still on this page.' }, { status: 422 });
      }
    }

    const inquiryNumber = `INQ-${randomUUID().replaceAll('-', '').toUpperCase()}`;
    const inserted = await transaction.request()
      .input('inquiryNumber', inquiryNumber)
      .input('inquiryType', inquiry.type)
      .input('customerName', inquiry.name)
      .input('customerEmail', inquiry.email)
      .input('contactNumber', inquiry.contactNumber)
      .input('customerId', customer?.id ?? 0)
      .input('hasCustomer', Boolean(customer))
      .input('comments', inquiry.comments || null)
      .query('INSERT INTO Inquiries (inquiryNumber, inquiryType, customerName, customerEmail, contactNumber, comments, customerId) OUTPUT INSERTED.id VALUES (@inquiryNumber, @inquiryType, @customerName, @customerEmail, @contactNumber, @comments, CASE WHEN @hasCustomer=1 THEN @customerId ELSE NULL END)');
    const inquiryId = (inserted.recordset[0] as { id: number }).id;

    for (const item of items) {
      await transaction.request()
        .input('inquiryId', inquiryId)
        .input('productId', item.productId)
        .input('quantity', item.quantity)
        .query('INSERT INTO InquiryItems (inquiryId, productId, quantity) VALUES (@inquiryId, @productId, @quantity)');
    }

    await transaction.commit();
    await logEvent('info', 'inquiry_saved');
    return Response.json({ inquiryNumber }, { status: 201 });
  } catch (error) {
    try { await transaction.rollback(); } catch { /* A commit may have closed the transaction already. */ }
    await logEvent('error', 'inquiry_save_failed', error);
    return Response.json({ error: 'We could not save your inquiry. Your details are still on this page.' }, { status: 500 });
  }
}
