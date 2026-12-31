import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { sameOrigin } from '@/lib/request-security';
import { saveCategoryHomeImage } from '@/lib/dashboard';
import { logEvent } from '@/lib/logger';

const maxBytes = 5 * 1024 * 1024;
const imageTypes: Record<string, { ext: string; magic: (bytes: Buffer) => boolean }> = {
  'image/jpeg': { ext: 'jpg', magic: b => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b.at(-2) === 0xff && b.at(-1) === 0xd9 },
  'image/png': { ext: 'png', magic: b => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) },
  'image/webp': { ext: 'webp', magic: b => b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' },
};

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  if (!await currentAdmin()) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  let form: FormData; try { form = await request.formData(); } catch { return NextResponse.json({ error: 'Upload a valid image.' }, { status: 400 }); }
  const file = form.get('file');
  const rawCategoryId = form.get('categoryId');
  const categoryId = rawCategoryId === null ? null : Number(rawCategoryId);
  if (rawCategoryId !== null && (!Number.isSafeInteger(Number(rawCategoryId)) || Number(rawCategoryId) < 1)) return NextResponse.json({ error: 'Invalid category ID.' }, { status: 400 });
  if (!(file instanceof File)) return NextResponse.json({ error: 'Choose an image file.' }, { status: 400 });
  if (file.size < 1 || file.size > maxBytes) return NextResponse.json({ error: 'Image must be between 1 byte and 5 MB.' }, { status: 400 });
  const rule = imageTypes[file.type]; if (!rule) return NextResponse.json({ error: 'Use a JPEG, PNG, or WebP image.' }, { status: 400 });
  const data = Buffer.from(await file.arrayBuffer()); if (!rule.magic(data)) return NextResponse.json({ error: 'Image contents do not match the selected file type.' }, { status: 400 });
  const imageFolder = categoryId === null ? 'products' : 'categories';
  const mediaRoot = resolve(process.cwd(), '..', process.env.MEDIA_ROOT ?? '../timber-loom-media');
  const directory = resolve(mediaRoot, 'images', imageFolder, 'admin');
  try {
    await mkdir(directory, { recursive: true });
    const filename = `${randomUUID()}.${rule.ext}`;
    await writeFile(resolve(directory, filename), data, { flag: 'wx' });
    const imageRef = `/media/images/${imageFolder}/admin/${filename}`;
    if (categoryId !== null && !await saveCategoryHomeImage(categoryId, imageRef)) {
      await logEvent('warn', 'image_upload_failed', 'Category was not found');
      return NextResponse.json({ error: 'Category not found.' }, { status: 404 });
    }
    await logEvent('info', 'image_uploaded');
    return NextResponse.json({ imageRef }, { status: 201 });
  } catch (error) {
    await logEvent('error', 'image_upload_failed', error);
    return NextResponse.json({ error: 'Image upload failed.' }, { status: 500 });
  }
}
