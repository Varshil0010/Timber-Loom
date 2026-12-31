import 'server-only';
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const N = 32_768;
const r = 8;
const p = 1;
const secret = () => {
  const value = process.env.CUSTOMER_AUTH_SECRET;
  if (!value || value.length < 40) throw new Error('Customer authentication is not configured.');
  return value;
};

export async function makeCustomerPasswordHash(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `scrypt$${N}$${r}$${p}$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

export async function verifyCustomerPassword(password: string, encoded: string): Promise<boolean> {
  const [algorithm, nValue, rValue, pValue, saltValue, keyValue] = encoded.split('$');
  if (algorithm !== 'scrypt' || Number(nValue) !== N || Number(rValue) !== r || Number(pValue) !== p || !saltValue || !keyValue) return false;
  const salt = Buffer.from(saltValue, 'base64url');
  const expected = Buffer.from(keyValue, 'base64url');
  if (salt.length !== 16 || expected.length !== 64) return false;
  return timingSafeEqual(await derive(password, salt), expected);
}

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => scrypt(password, salt, 64, { N, r, p, maxmem: 128 * 1024 * 1024 }, (error, key) => error ? reject(error) : resolve(key as Buffer)));
}

export function newCustomerSessionToken(): string { return randomBytes(32).toString('base64url'); }
export function hashCustomerSessionToken(token: string): string { return createHmac('sha256', secret()).update(`session:${token}`).digest('hex'); }
export function customerThrottleKey(email: string): string { return createHmac('sha256', secret()).update(`login:${email}`).digest('hex'); }

