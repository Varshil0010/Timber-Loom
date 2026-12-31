import { randomBytes, randomUUID, scrypt as scryptCallback } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const envText = await readFile('.env.local', 'utf8');
const connectionString = process.env.MSSQL_CONNECTION_STRING ?? envText.match(/^MSSQL_CONNECTION_STRING=(.*)$/m)?.[1]?.trim();
if (!connectionString) throw new Error('MSSQL_CONNECTION_STRING is not configured.');
const require = createRequire(import.meta.url);
const driver = require('mssql/msnodesqlv8');
const pool = await driver.connect({ connectionString });
const tx = pool.transaction();
const password = randomBytes(32).toString('base64url');
const salt = randomBytes(16);
const key = await scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
const passwordHash = `scrypt$32768$8$1$${salt.toString('base64url')}$${Buffer.from(key).toString('base64url')}`;
try {
  await tx.begin();
  const suffix = randomUUID().replaceAll('-', '').slice(0, 20);
  const accountA = await tx.request().input('name', 'Auth isolation test A').input('email', `auth-a-${suffix}@example.invalid`).input('normalizedEmail', `auth-a-${suffix}@example.invalid`).input('contactNumber', '+10000000001').input('passwordHash', passwordHash)
    .query('INSERT INTO dbo.Customers(name,email,normalizedEmail,contactNumber,passwordHash) OUTPUT INSERTED.id VALUES(@name,@email,@normalizedEmail,@contactNumber,@passwordHash)');
  const accountB = await tx.request().input('name', 'Auth isolation test B').input('email', `auth-b-${suffix}@example.invalid`).input('normalizedEmail', `auth-b-${suffix}@example.invalid`).input('contactNumber', '+10000000002').input('passwordHash', passwordHash)
    .query('INSERT INTO dbo.Customers(name,email,normalizedEmail,contactNumber,passwordHash) OUTPUT INSERTED.id VALUES(@name,@email,@normalizedEmail,@contactNumber,@passwordHash)');
  const customerA = Number(accountA.recordset[0].id); const customerB = Number(accountB.recordset[0].id);
  const tokenA = randomBytes(32).toString('hex'); const tokenB = randomBytes(32).toString('hex');
  await tx.request().input('tokenHash', tokenA).input('customerId', customerA).input('expiresAt', new Date(Date.now() + 60_000)).query('INSERT INTO dbo.CustomerSessions(tokenHash,customerId,expiresAt) VALUES(@tokenHash,@customerId,@expiresAt)');
  await tx.request().input('tokenHash', tokenB).input('customerId', customerB).input('expiresAt', new Date(Date.now() + 60_000)).query('INSERT INTO dbo.CustomerSessions(tokenHash,customerId,expiresAt) VALUES(@tokenHash,@customerId,@expiresAt)');
  const products = await tx.request().query('SELECT TOP (2) id FROM dbo.Products WHERE isActive=1 ORDER BY id');
  if (products.recordset.length < 2) throw new Error('Two active products are required for the wishlist isolation check.');
  const productA = Number(products.recordset[0].id); const productB = Number(products.recordset[1].id);
  const saveWishlistRow = (customerId, productId) => tx.request().input('customerId', customerId).input('productId', productId).query(`IF NOT EXISTS(SELECT 1 FROM dbo.CustomerWishlistItems WITH (UPDLOCK,HOLDLOCK) WHERE customerId=@customerId AND productId=@productId) INSERT INTO dbo.CustomerWishlistItems(customerId,productId) VALUES(@customerId,@productId)`);
  await saveWishlistRow(customerA, productA);
  await saveWishlistRow(customerA, productA);
  let cycleCheck = await tx.request().input('customerId', customerA).input('productId', productA).query('SELECT COUNT(*) AS matchingRows FROM dbo.CustomerWishlistItems WHERE customerId=@customerId AND productId=@productId');
  if (Number(cycleCheck.recordset[0]?.matchingRows) !== 1) throw new Error('Repeated wishlist saves created duplicate rows.');
  await tx.request().input('customerId', customerA).input('productId', productA).query('DELETE FROM dbo.CustomerWishlistItems WHERE customerId=@customerId AND productId=@productId');
  cycleCheck = await tx.request().input('customerId', customerA).input('productId', productA).query('SELECT COUNT(*) AS matchingRows FROM dbo.CustomerWishlistItems WHERE customerId=@customerId AND productId=@productId');
  if (Number(cycleCheck.recordset[0]?.matchingRows) !== 0) throw new Error('Wishlist removal did not delete the customer/product row.');
  await saveWishlistRow(customerA, productA);
  cycleCheck = await tx.request().input('customerId', customerA).input('productId', productA).query('SELECT COUNT(*) AS matchingRows FROM dbo.CustomerWishlistItems WHERE customerId=@customerId AND productId=@productId');
  if (Number(cycleCheck.recordset[0]?.matchingRows) !== 1) throw new Error('Wishlist re-save did not restore the customer/product row.');
  await tx.request().input('customerId', customerB).input('productId', productB).query('INSERT INTO dbo.CustomerWishlistItems(customerId,productId) VALUES(@customerId,@productId)');
  const inquiryA = `INQ-AUTH-TEST-A-${suffix}`; const inquiryB = `INQ-AUTH-TEST-B-${suffix}`;
  for (const [customerId, inquiryNumber] of [[customerA, inquiryA], [customerB, inquiryB]]) {
    await tx.request().input('customerId', customerId).input('inquiryNumber', inquiryNumber).query("INSERT INTO dbo.Inquiries(inquiryNumber,inquiryType,customerName,customerEmail,contactNumber,customerId) VALUES(@inquiryNumber,N'list',N'Isolation Test',N'test@example.invalid',N'+10000000000',@customerId)");
  }
  const sessionA = await tx.request().input('tokenHash', tokenA).query('SELECT customerId FROM dbo.CustomerSessions WHERE tokenHash=@tokenHash AND revokedAt IS NULL AND expiresAt>SYSUTCDATETIME()');
  const sessionB = await tx.request().input('tokenHash', tokenB).query('SELECT customerId FROM dbo.CustomerSessions WHERE tokenHash=@tokenHash AND revokedAt IS NULL AND expiresAt>SYSUTCDATETIME()');
  const ownA = await tx.request().input('customerId', customerA).query('SELECT inquiryNumber FROM dbo.Inquiries WHERE customerId=@customerId');
  const ownB = await tx.request().input('customerId', customerB).query('SELECT inquiryNumber FROM dbo.Inquiries WHERE customerId=@customerId');
  const listA = await tx.request().input('customerId', customerA).query('SELECT productId FROM dbo.CustomerWishlistItems WHERE customerId=@customerId');
  const listB = await tx.request().input('customerId', customerB).query('SELECT productId FROM dbo.CustomerWishlistItems WHERE customerId=@customerId');
  if (Number(sessionA.recordset[0]?.customerId) !== customerA || Number(sessionB.recordset[0]?.customerId) !== customerB || ownA.recordset.length !== 1 || ownA.recordset[0].inquiryNumber !== inquiryA || ownB.recordset.length !== 1 || ownB.recordset[0].inquiryNumber !== inquiryB || listA.recordset.length !== 1 || Number(listA.recordset[0].productId) !== productA || listB.recordset.length !== 1 || Number(listB.recordset[0].productId) !== productB) throw new Error('Customer session or ownership isolation check failed.');
  console.log('Two-account session, wishlist, and inquiry isolation checks passed.');
} finally {
  try { await tx.rollback(); } catch {}
  await pool.close();
}
