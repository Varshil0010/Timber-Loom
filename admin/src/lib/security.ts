import 'server-only';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
const N = 32_768;
const r = 8;
const p = 1;

export async function makePasswordHash(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `scrypt$${N}$${r}$${p}$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  const [algorithm, nValue, rValue, pValue, saltValue, keyValue] = encoded.split('$');
  if (algorithm !== 'scrypt' || !nValue || !rValue || !pValue || !saltValue || !keyValue) return false;
  if (Number(nValue) !== N || Number(rValue) !== r || Number(pValue) !== p) return false;
  const salt = Buffer.from(saltValue, 'base64url');
  const expected = Buffer.from(keyValue, 'base64url');
  if (salt.length !== 16 || expected.length !== 64) return false;
  const actual = await derive(password, salt);
  return timingSafeEqual(actual, expected);
}

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => scrypt(password, salt, 64, { N, r, p, maxmem: 128 * 1024 * 1024 }, (error, key) => error ? reject(error) : resolve(key as Buffer)));
}

export function newSessionToken(): string { return randomBytes(32).toString('base64url'); }
export function hashSessionToken(token: string): string { return createHash('sha256').update(token).digest('hex'); }
export function hashThrottleKey(username: string): string { return createHash('sha256').update(`admin-login:${username}`).digest('hex'); }
