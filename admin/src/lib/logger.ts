import 'server-only';
import { appendFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';

type LogLevel = 'info' | 'warn' | 'error';
const appName = 'admin';
let lastCleanupDate = '';

function istParts(date: Date): Record<string, string> {
  return Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(date).filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
}

function safeErrorMessage(error: unknown): string {
  if (typeof error === 'string') return error.replace(/[\r\n\t]+/g, ' ').slice(0, 200);
  if (!(error instanceof Error)) return 'Unknown server error';
  const name = /^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(error.name) ? error.name : 'Error';
  const code = 'code' in error && typeof error.code === 'string' && /^[A-Z0-9_-]{1,40}$/i.test(error.code) ? ` (${error.code})` : '';
  return `${name}${code}; message details withheld`;
}

async function trimOldLogs(directory: string, dateKey: string) {
  if (lastCleanupDate === dateKey) return;
  lastCleanupDate = dateKey;
  const oldestKept = istParts(new Date(Date.now() - 13 * 24 * 60 * 60 * 1000));
  const cutoff = `${oldestKept.year}-${oldestKept.month}-${oldestKept.day}`;
  const names = await readdir(directory);
  await Promise.all(names.filter(name => {
    const match = new RegExp(`^${appName}-(\\d{4}-\\d{2}-\\d{2})\\.log$`).exec(name);
    return Boolean(match && match[1] < cutoff);
  }).map(name => unlink(join(directory, name)).catch(() => undefined)));
}

export async function logEvent(level: LogLevel, action: string, error?: unknown): Promise<void> {
  try {
    const parts = istParts(new Date());
    const dateKey = `${parts.year}-${parts.month}-${parts.day}`;
    const entry = {
      time: `${dateKey}T${parts.hour}:${parts.minute}:${parts.second}+05:30`,
      level,
      app: appName,
      action: action.replace(/[^a-z0-9_.-]/gi, '_').slice(0, 80),
      errorMessage: error === undefined ? null : safeErrorMessage(error),
    };
    const line = JSON.stringify(entry);
    try { console.log(line); } catch { /* Logging must not affect the request. */ }

    const configuredDirectory = process.env.LOG_DIR;
    if (!configuredDirectory) return;
    const appRoot = resolve(process.cwd(), '..');
    const directory = resolve(appRoot, configuredDirectory);
    await mkdir(directory, { recursive: true });
    await appendFile(join(directory, `${appName}-${dateKey}.log`), `${line}\n`, 'utf8');
    await trimOldLogs(directory, dateKey);
  } catch {
    // File logging is best-effort and must never break application work.
  }
}
