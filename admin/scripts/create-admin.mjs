import { randomBytes, scryptSync } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';

const envFile = resolve(dirname(fileURLToPath(import.meta.url)), '../.env.local');
if (existsSync(envFile)) for (const line of readFileSync(envFile, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
  const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
  if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^(["'])(.*)\1$/, '$2');
}

function hiddenPrompt(label) {
  return new Promise((resolve, reject) => {
    if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') return reject(new Error('Run this command in an interactive terminal.'));
    stdout.write(label);
    let value = '';
    const onData = chunk => {
      for (const char of chunk.toString('utf8')) {
        if (char === '\r' || char === '\n') {
          stdin.setRawMode(false); stdin.pause(); stdin.off('data', onData); stdout.write('\n'); resolve(value); return;
        }
        if (char === '\u0003') { stdin.setRawMode(false); stdin.off('data', onData); reject(new Error('Cancelled.')); return; }
        if (char === '\u007f' || char === '\b') value = value.slice(0, -1);
        else if (char >= ' ') value += char;
      }
    };
    stdin.setRawMode(true); stdin.resume(); stdin.on('data', onData);
  });
}

const usernamePrompt = createInterface({ input: stdin, output: stdout });
try {
  const username = (await usernamePrompt.question('Admin username: ')).trim().toLowerCase();
  usernamePrompt.close();
  if (!/^[a-z0-9][a-z0-9._-]{2,99}$/.test(username)) throw new Error('Use 3â€“100 lowercase letters, numbers, dots, underscores, or hyphens.');
  const password = await hiddenPrompt('Password (hidden): ');
  const confirm = await hiddenPrompt('Confirm password (hidden): ');
  if (password.length < 12 || password.length > 256) throw new Error('Password must be 12â€“256 characters.');
  if (password !== confirm) throw new Error('Passwords do not match.');
  const salt = randomBytes(16); const N = 32768; const r = 8; const p = 1;
  const hash = scryptSync(password, salt, 64, { N, r, p, maxmem: 128 * 1024 * 1024 });
  const passwordHash = `scrypt$${N}$${r}$${p}$${salt.toString('base64url')}$${hash.toString('base64url')}`;
  const connectionString = process.env.MSSQL_CONNECTION_STRING;
  const require = createRequire(import.meta.url);
  const driver = process.env.MSSQL_DRIVER ?? 'msnodesqlv8';
  let pool;
  if (driver === 'msnodesqlv8') {
    if (!connectionString) throw new Error('MSSQL_CONNECTION_STRING is required for msnodesqlv8.');
    const { connect } = require('mssql/msnodesqlv8');
    pool = await connect({ connectionString });
  } else if (driver === 'tedious') {
    const sql = require('mssql');
    const { MSSQL_SERVER, MSSQL_DATABASE, MSSQL_USER, MSSQL_PASSWORD } = process.env;
    if (!MSSQL_SERVER || !MSSQL_DATABASE || !MSSQL_USER || !MSSQL_PASSWORD) throw new Error('MSSQL_SERVER, MSSQL_DATABASE, MSSQL_USER, and MSSQL_PASSWORD are required for tedious.');
    pool = await sql.connect({ server: MSSQL_SERVER, port: Number(process.env.MSSQL_PORT ?? 1433), database: MSSQL_DATABASE, user: MSSQL_USER, password: MSSQL_PASSWORD, options: { encrypt: true, trustServerCertificate: process.env.MSSQL_TRUST_SERVER_CERTIFICATE === 'true' } });
  } else throw new Error('MSSQL_DRIVER must be msnodesqlv8 or tedious.');
  try {
    const result = await pool.request().input('username', username).input('passwordHash', passwordHash)
      .query('IF EXISTS(SELECT 1 FROM dbo.AdminUsers WHERE username=@username) THROW 50001,\'Admin username already exists.\',1; INSERT INTO dbo.AdminUsers(username,passwordHash) VALUES(@username,@passwordHash);');
    void result;
  } finally { await pool.close(); }
  stdout.write(`Created admin user ${username}. The password was stored only as a scrypt hash.\n`);
} finally { usernamePrompt.close(); }
