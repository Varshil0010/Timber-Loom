import { NextResponse } from 'next/server';
import { currentCustomer } from '@/lib/customer-auth';
import { getPool } from '@/lib/db';

async function itemsFor(customerId: number) {
  const pool = await getPool(); if (!pool) return [];
  const result = await pool.request().input('customerId', customerId).query(`SELECT p.id,p.sku,p.slug,p.title,p.imageRef,p.price,p.salePrice FROM dbo.CustomerWishlistItems w JOIN dbo.Products p ON p.id=w.productId WHERE w.customerId=@customerId AND p.isActive=1 ORDER BY w.createdAt DESC`);
  return result.recordset;
}
export async function GET() {
  const customer = await currentCustomer();
  return NextResponse.json({ signedIn: Boolean(customer), items: customer ? await itemsFor(customer.id) : [] }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
}
export async function POST(request: Request) {
  const origin = request.headers.get('origin'); const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try { if (!origin || !host || new URL(origin).host !== host) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 }); } catch { return NextResponse.json({ error: 'Request rejected.' }, { status: 403 }); }
  const customer = await currentCustomer(); if (!customer) return NextResponse.json({ error: 'Sign in to save your wishlist.' }, { status: 401 });
  let body: unknown; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid wishlist request.' }, { status: 400 }); }
  const data = body && typeof body === 'object' ? body as Record<string, unknown> : {};
  const ids = Array.isArray(data.productIds) ? [...new Set(data.productIds.filter((id): id is number => Number.isSafeInteger(id) && id > 0))].slice(0, 500) : [];
  const pool = await getPool(); if (!pool) return NextResponse.json({ error: 'Wishlist is unavailable.' }, { status: 503 });
  const tx = pool.transaction(); await tx.begin();
  try {
    if (data.action === 'merge') {
      for (const productId of ids) await tx.request().input('customerId', customer.id).input('productId', productId).query(`IF EXISTS(SELECT 1 FROM dbo.Products WHERE id=@productId AND isActive=1) AND NOT EXISTS(SELECT 1 FROM dbo.CustomerWishlistItems WITH (UPDLOCK,HOLDLOCK) WHERE customerId=@customerId AND productId=@productId) INSERT INTO dbo.CustomerWishlistItems(customerId,productId) VALUES(@customerId,@productId)`);
    } else if (data.action === 'save' && Number.isSafeInteger(data.productId) && Number(data.productId) > 0) {
      const productId = Number(data.productId);
      await tx.request().input('customerId', customer.id).input('productId', productId).query(`IF EXISTS(SELECT 1 FROM dbo.Products WHERE id=@productId AND isActive=1) AND NOT EXISTS(SELECT 1 FROM dbo.CustomerWishlistItems WITH (UPDLOCK,HOLDLOCK) WHERE customerId=@customerId AND productId=@productId) INSERT INTO dbo.CustomerWishlistItems(customerId,productId) VALUES(@customerId,@productId)`);
    } else if (data.action === 'remove' && Number.isSafeInteger(data.productId) && Number(data.productId) > 0) {
      await tx.request().input('customerId', customer.id).input('productId', Number(data.productId)).query('DELETE FROM dbo.CustomerWishlistItems WHERE customerId=@customerId AND productId=@productId');
    } else { await tx.rollback(); return NextResponse.json({ error: 'Invalid wishlist request.' }, { status: 400 }); }
    await tx.commit(); return NextResponse.json({ items: await itemsFor(customer.id) }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
  } catch (error) { try { await tx.rollback(); } catch {} throw error; }
}
