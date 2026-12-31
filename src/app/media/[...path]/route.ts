import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, relative, resolve, sep } from 'node:path';


const contentTypes: Record<string, string> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml' };

export async function GET(_request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  if (!path.length || path.some(part => !part || part === '.' || part === '..' || part.includes('\\') || part.includes('/'))) return new Response('Not found', { status: 404 });
  const root = resolve(/*turbopackIgnore: true*/ process.env.MEDIA_ROOT ?? resolve(process.cwd(), '..', 'timber-loom-media'));
  const filename = resolve(root, ...path);
  const relativePath = relative(root, filename);
  if (relativePath === '..' || relativePath.startsWith(`..${sep}`) || resolve(filename) === root) return new Response('Not found', { status: 404 });
  try {
    const info = await stat(filename);
    if (!info.isFile()) return new Response('Not found', { status: 404 });
    return new Response(createReadStream(filename) as unknown as ReadableStream, { headers: { 'Content-Type': contentTypes[extname(filename).toLowerCase()] ?? 'application/octet-stream', 'Content-Length': String(info.size), 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
  } catch { return new Response('Not found', { status: 404 }); }
}



