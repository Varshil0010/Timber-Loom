import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const root = process.cwd();
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const productsPath = path.join(root, 'src/data/products.json');
const imageMapPath = path.join(root, 'src/lib/product-images.ts');
const creditPath = path.join(root, 'docs/image-credits.md');
const updateSqlPath = path.join(root, 'db/update-product-image-paths.sql');
const setupSqlPath = path.join(root, 'db/setup.sql');
const progressPath = path.join(root, 'scripts/unique-product-images.progress.json');
const productRows = readJson('src/data/products.json');
const plans = readJson('src/data/subcategory-sample-plan.json');
const categories = readJson('src/data/categories.json');
const extras = readJson('src/data/product-category-extras.json');
const sampleImageMapSource = fs.readFileSync(imageMapPath, 'utf8');
const imageArrays = parseImageArrays(sampleImageMapSource);
const rootById = new Map(categories.map((category) => [category.id, category]));
const categoryNames = new Map();
for (const category of categories) {
  categoryNames.set(category.slug, category.name);
  for (const column of category.columns ?? []) {
    for (const item of column.items) categoryNames.set(item.slug, item.name);
  }
}
const extraBySku = new Map(extras.map((row) => [row.sku, row.categories]));
const planByProductType = new Map(plans.map((plan) => [normalize(plan.productType), plan.categorySlug]));
const sampleRows = plans.flatMap((plan) => {
  const images = imageArrays.get(plan.categorySlug) ?? [];
  return Array.from({ length: plan.newCount }, (_, index) => ({
    sku: `SKU-${plan.prefix}-${101 + index}`,
    slug: `${plan.prefix.toLowerCase()}-sample-${101 + index}`,
    title: `${plan.title} ${101 + index}`,
    productType: plan.productType,
    imageRef: images.length ? `/images/products/${images[index % images.length]}` : '',
    categorySlug: plan.categorySlug,
    parentSlug: plan.parentSlug,
    sampleIndex: index + 1,
    isSample: true,
  }));
});
const baseRows = productRows.map((product) => {
  const rootCategory = rootById.get(product.categoryId);
  const categorySlug = extraBySku.get(product.sku)?.[0]
    ?? planByProductType.get(normalize(product.productType))
    ?? '';
  return { ...product, categorySlug, parentSlug: rootCategory?.slug ?? '', isSample: false };
});
const allRows = [...baseRows, ...sampleRows];
const progress = loadProgress();
const usedPhotoIds = new Set([
  ...existingOpenverseIds(fs.readFileSync(creditPath, 'utf8')),
  ...(progress.usedPhotoIds ?? []).map(String),
]);

function normalize(value) {
  return String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parseImageArrays(source) {
  const start = source.indexOf('const imagesByCategory');
  const end = source.indexOf('\n  };', start);
  if (start < 0 || end < 0) throw new Error('Could not read product image category mappings.');
  const objectText = source.slice(start, end);
  const entries = new Map();
  for (const line of objectText.split(/\r?\n/)) {
    const match = line.match(/^\s*['"]?([^'"\s:]+)['"]?\s*:\s*\[([^\]]*)\]/);
    if (!match) continue;
    entries.set(match[1], [...match[2].matchAll(/['"]([^'"]+)['"]/g)].map((item) => item[1]));
  }
  return entries;
}

function loadProgress() {
  if (!fs.existsSync(progressPath)) return { version: 1, assignments: {}, attempts: {}, noPhoto: {}, rejected: {}, searchCache: {}, usedPhotoIds: [] };
  const value = JSON.parse(fs.readFileSync(progressPath, 'utf8'));
  return { version: 1, assignments: {}, attempts: {}, noPhoto: {}, rejected: {}, searchCache: {}, usedPhotoIds: [], ...value };
}

function saveProgress() {
  progress.usedPhotoIds = [...usedPhotoIds].sort((a, b) => Number(a) - Number(b));
  fs.writeFileSync(progressPath, `${JSON.stringify(progress, null, 2)}\n`);
}

function existingOpenverseIds(markdown) {
  const ids = new Set();
  for (const match of markdown.matchAll(/openverse(?:\.org|\.com)?\/(?:photos\/|v1\/images\/)([a-f0-9-]{36})/gi)) ids.add(match[1].toLowerCase());
  return ids;
}

function imageFile(imageRef) {
  if (!imageRef || imageRef.startsWith('http:') || imageRef.startsWith('https:')) return null;
  const normalized = imageRef.replace(/^\//, '').replaceAll('/', path.sep);
  const file = path.resolve(root, 'public', normalized);
  return file.startsWith(path.resolve(root, 'public') + path.sep) ? file : null;
}

function imageIdentity(row) {
  const file = imageFile(row.imageRef);
  if (!file || !fs.existsSync(file) || row.imageRef === '/images/placeholder.svg') return `missing:${row.imageRef || row.sku}`;
  const digest = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  return `sha256:${digest}`;
}

function sharedRows() {
  const groups = new Map();
  for (const row of allRows) {
    if (row.imageRef.startsWith('/images/products/admin/')) continue;
    const identity = imageIdentity(row);
    if (!groups.has(identity)) groups.set(identity, []);
    groups.get(identity).push(row);
  }
  const targets = [];
  for (const [identity, rows] of groups) {
    if (identity.startsWith('missing:')) targets.push(...rows);
    else if (rows.length > 1) targets.push(...rows.slice(1));
  }
  return { groups, targets };
}

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const minimumApiIntervalMs = 3_300;
const maximumAnonymousRequestsPerUtcDay = 8;

class DailyRequestLimitReached extends Error {}
class UnavailableImageError extends Error {}

async function fetchPhotos(categorySlug, page) {
  const cacheKey = `${categorySlug}:${page}`;
  if (Array.isArray(progress.searchCache[cacheKey])) return progress.searchCache[cacheKey];
  const categoryName = categoryNames.get(categorySlug);
  if (!categoryName) return [];
  const utcDay = new Date().toISOString().slice(0, 10);
  if (progress.openverseRequestDay !== utcDay) {
    progress.openverseRequestDay = utcDay;
    progress.openverseRequestsToday = 0;
  }
  if (progress.openverseRequestsToday >= maximumAnonymousRequestsPerUtcDay) {
    throw new DailyRequestLimitReached(`Reached the local ${maximumAnonymousRequestsPerUtcDay}-request daily cap; progress is saved for a later run.`);
  }
  const lastRateHeadersAt = progress.lastRateHeadersAt
    ?? (progress.requestDay && progress.lastApiRequestAt ? new Date(progress.lastApiRequestAt).toISOString() : null);
  if (lastRateHeadersAt?.startsWith(utcDay) && progress.lastRateHeaders?.['x-ratelimit-available-anon_search'] === '0') {
    throw new DailyRequestLimitReached('Openverse anonymous daily search quota is exhausted; progress is saved for a later UTC day.');
  }
  const last = Number(progress.lastApiRequestAt ?? 0);
  const wait = minimumApiIntervalMs - (Date.now() - last);
  if (wait > 0) {
    console.log(`Rate-limit pause: ${Math.ceil(wait / 1000)}s before the next category search.`);
    await sleep(wait);
  }
  progress.lastApiRequestAt = Date.now();
  progress.openverseRequestsToday = Number(progress.openverseRequestsToday ?? 0) + 1;
  saveProgress();
  const url = new URL('https://api.openverse.org/v1/images/');
  url.searchParams.set('q', categoryName);
  url.searchParams.set('license', 'cc0,pdm');
  url.searchParams.set('page_size', '20');
  url.searchParams.set('page', String(page));
  const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(30_000) });
  progress.lastRateHeaders = Object.fromEntries([...response.headers.entries()].filter(([name]) => name.toLowerCase().startsWith('x-ratelimit-')));
  progress.lastRateHeadersAt = new Date().toISOString();
  saveProgress();
  if (response.status === 429) {
    const retryAfter = Number(response.headers.get('retry-after'));
    const delay = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 60_000;
    if (delay > 10 * 60_000) throw new DailyRequestLimitReached('Openverse asked for a long rate-limit pause; progress is saved for a later run.');
    console.log(`Openverse rate-limit pause: ${Math.ceil(delay / 1000)}s.`);
    await sleep(delay);
    return fetchPhotos(categorySlug, page);
  }
  if (!response.ok) throw new Error(`Openverse category search failed with HTTP ${response.status}.`);
  const body = await response.json();
  progress.searchCache[cacheKey] = Array.isArray(body.results) ? body.results : [];
  saveProgress();
  return progress.searchCache[cacheKey];
}

function safeFilePart(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
}

async function downloadCandidate(row) {
  const previous = progress.attempts[row.sku];
  if (previous?.photoId && previous?.downloadUrl && previous?.imageRef) {
    const file = imageFile(previous.imageRef);
    if (file && fs.existsSync(file)) {
      progress.assignments[row.sku] = previous;
      saveProgress();
      return previous;
    }
    try {
      await downloadImage(previous.downloadUrl, file);
      progress.assignments[row.sku] = previous;
      saveProgress();
      return previous;
    } catch (error) {
      if (!(error instanceof UnavailableImageError)) throw error;
      delete progress.attempts[row.sku];
      saveProgress();
    }
  }

  if (!row.categorySlug) {
    progress.noPhoto[row.sku] = 'No subcategory mapping is available.';
    saveProgress();
    return null;
  }
  const queryUsed = new Set();
  for (let page = 1; page <= 5; page += 1) {
    const photos = await fetchPhotos(row.categorySlug, page);
    const candidates = photos.filter((item) => {
      const id = String(item.id).toLowerCase();
      if (!id || usedPhotoIds.has(id) || queryUsed.has(id)) return false;
      return (item.license === 'cc0' || item.license === 'pdm') && Boolean(item.url);
    });
    for (const item of photos) queryUsed.add(String(item.id).toLowerCase());
    for (const photo of candidates) {
      const id = String(photo.id).toLowerCase();
      const imageRef = `/images/products/openverse-${safeFilePart(id)}-${safeFilePart(row.sku)}.jpg`;
      const assignment = {
        sku: row.sku,
        title: row.title,
        categorySlug: row.categorySlug,
        imageRef,
        photoId: id,
        creator: photo.creator ?? 'Unknown creator',
        photoUrl: photo.foreign_landing_url ?? photo.detail_url,
        downloadUrl: photo.url,
        license: photo.license,
        licenseUrl: photo.license_url,
        previousImageRef: row.imageRef || null,
      };
      usedPhotoIds.add(id);
      progress.attempts[row.sku] = assignment;
      saveProgress();
      try {
        await downloadImage(assignment.downloadUrl, imageFile(imageRef));
      } catch (error) {
        if (!(error instanceof UnavailableImageError)) throw error;
        delete progress.attempts[row.sku];
        saveProgress();
        continue;
      }
      progress.assignments[row.sku] = assignment;
      delete progress.noPhoto[row.sku];
      saveProgress();
      return assignment;
    }
  }

  progress.noPhoto[row.sku] = `No unused CC0/PDM Openverse photo returned for ${categoryNames.get(row.categorySlug) ?? row.categorySlug}.`;
  saveProgress();
  return null;
}

async function downloadImage(url, file) {
  if (!file) throw new Error('Openverse image destination is outside public/.');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (response.status === 403 || response.status === 404) throw new UnavailableImageError(`Openverse source returned HTTP ${response.status}.`);
  if (!response.ok) throw new Error(`Openverse image download failed with HTTP ${response.status}.`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length > 40 * 1024 * 1024) throw new Error('Openverse image exceeds the 40 MB size limit.');
  try {
    await sharp(bytes).rotate().jpeg({ quality: 88, mozjpeg: true }).toFile(file);
  } catch {
    throw new Error('Openverse image could not be decoded; no product data was updated.');
  }
}

function xml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

async function createContactSheets(finalRows) {
  const outputDir = path.join(root, 'docs/product-image-contact-sheets');
  fs.mkdirSync(outputDir, { recursive: true });
  const groups = new Map();
  for (const row of finalRows) {
    const rootSlug = row.parentSlug || rootById.get(row.categoryId)?.slug || 'uncategorized';
    if (!groups.has(rootSlug)) groups.set(rootSlug, []);
    groups.get(rootSlug).push(row);
  }
  const columns = 5;
  const cellWidth = 220;
  const cellHeight = 176;
  for (const [category, rows] of groups) {
    const sorted = rows.sort((a, b) => String(a.categorySlug).localeCompare(String(b.categorySlug)) || a.sku.localeCompare(b.sku));
    const layers = [];
    const missing = [];
    for (let index = 0; index < sorted.length; index += 1) {
      const row = sorted[index];
      const file = imageFile(row.imageRef);
      const left = index % columns * cellWidth;
      const top = Math.floor(index / columns) * cellHeight;
      if (!file || !fs.existsSync(file) || row.imageRef === '/images/placeholder.svg') {
        missing.push(row.sku);
        continue;
      }
      const image = await sharp(file).resize(200, 132, { fit: 'cover' }).jpeg({ quality: 78 }).toBuffer();
      layers.push({ input: image, left: left + 10, top: top + 6 });
      const caption = `${row.sku} | ${categoryNames.get(row.categorySlug) ?? row.categorySlug ?? 'Category'}`;
      const label = Buffer.from(`<svg width="${cellWidth}" height="30"><rect width="100%" height="100%" fill="white"/><text x="8" y="19" font-family="Arial" font-size="11" fill="#222">${xml(caption)}</text></svg>`);
      layers.push({ input: label, left, top: top + 140 });
    }
    const rowsCount = Math.ceil(sorted.length / columns);
    await sharp({ create: { width: columns * cellWidth, height: Math.max(rowsCount, 1) * cellHeight, channels: 3, background: '#eee' } })
      .composite(layers)
      .jpeg({ quality: 86 })
      .toFile(path.join(outputDir, `products-${safeFilePart(category)}.jpg`));
    if (missing.length) console.log(`NO PHOTO ${category}: ${missing.join(', ')}`);
  }
  console.log(`Contact sheets: ${path.relative(root, outputDir)} (${groups.size} root categories).`);
}

function writeJsonAndMappings() {
  const assignmentBySku = progress.assignments;
  const finalBase = productRows.map((product) => ({
    ...product,
    imageRef: progress.rejected[product.sku]?.previousImageRef ?? assignmentBySku[product.sku]?.imageRef ?? product.imageRef,
  }));
  fs.writeFileSync(productsPath, `${JSON.stringify(finalBase, null, 2)}\n`);

  const finalSamplesByCategory = new Map();
  for (const sample of sampleRows) {
    const finalRef = progress.rejected[sample.sku]?.previousImageRef ?? assignmentBySku[sample.sku]?.imageRef ?? sample.imageRef;
    if (!finalSamplesByCategory.has(sample.categorySlug)) finalSamplesByCategory.set(sample.categorySlug, []);
    finalSamplesByCategory.get(sample.categorySlug).push(path.basename(finalRef));
  }
  let updatedMap = sampleImageMapSource;
  for (const [slug, files] of finalSamplesByCategory) {
    const escapedSlug = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(^\\s*['"]?${escapedSlug}['"]?\\s*:\\s*)\\[[^\\]]*\\]`, 'm');
    if (!re.test(updatedMap)) throw new Error(`Missing product image mapping for ${slug}.`);
    updatedMap = updatedMap.replace(re, `$1[${files.map((file) => `'${file}'`).join(', ')}]`);
  }
  fs.writeFileSync(imageMapPath, updatedMap);

  updateCredits(assignmentBySku);
  updateSql(assignmentBySku);
  updateSetup(finalBase, finalSamplesByCategory);
}

function updateCredits(assignments) {
  let markdown = fs.readFileSync(creditPath, 'utf8');
  let changed = false;
  for (const sku of Object.keys(progress.rejected)) {
    const next = markdown.split('\n').filter((line) => !line.includes(`(${sku})`)).join('\n');
    changed ||= next !== markdown;
    markdown = next;
  }
  const alreadyCredited = new Set([...markdown.matchAll(/`public\/images\/products\/([^`]+)`/g)].map((match) => match[1]));
  const entries = Object.values(assignments).filter((item) => !alreadyCredited.has(path.basename(item.imageRef)));
  if (!entries.length) {
    if (changed) fs.writeFileSync(creditPath, markdown);
    return;
  }
  const rows = entries.sort((a, b) => a.sku.localeCompare(b.sku)).map((item) =>
    `| ${item.title} (${item.sku}) | \`public${item.imageRef}\` | [${item.creator}](${item.photoUrl}) — [${item.license.toUpperCase()}](${item.licenseUrl}) |`,
  );
  markdown += `\n\n## Unique product photos — Openverse (CC0 / PDM)\n\n| Product | Local file | Creator / source and license |\n|---|---|---|\n${rows.join('\n')}\n`;
  fs.writeFileSync(creditPath, markdown);
}

function updateSql(assignments) {
  let sql = fs.readFileSync(updateSqlPath, 'utf8');
  const original = sql;
  for (const sku of Object.keys(progress.rejected)) sql = sql.split('\n').filter((line) => !line.includes(`WHERE sku = N'${sku}' AND imageRef =`)).join('\n');
  const added = [];
  for (const item of Object.values(assignments).sort((a, b) => a.sku.localeCompare(b.sku))) {
    const oldRef = item.previousImageRef;
    if (!oldRef || oldRef === item.imageRef || oldRef.startsWith('/images/products/admin/')) continue;
    if (sql.includes(`WHERE sku = N'${item.sku}' AND imageRef = N'${oldRef}'`)) continue;
    const quote = (value) => value.replaceAll("'", "''");
    added.push(`UPDATE dbo.Products SET imageRef = N'${quote(item.imageRef)}' WHERE sku = N'${quote(item.sku)}' AND imageRef = N'${quote(oldRef)}';`);
  }
  if (added.length) {
    const goIndex = sql.lastIndexOf('\nGO');
    sql = goIndex >= 0 ? `${sql.slice(0, goIndex)}\n\n-- Exact old-path guards preserve reruns, unique photos, and admin uploads.\n${added.join('\n')}\n${sql.slice(goIndex)}` : `${sql}\n${added.join('\n')}\n`;
  }
  if (sql !== original) fs.writeFileSync(updateSqlPath, sql);
}

function updateSetup(finalBase, finalSamplesByCategory) {
  let sql = fs.readFileSync(setupSqlPath, 'utf8');
  for (const product of finalBase) {
    const old = productRows.find((row) => row.sku === product.sku)?.imageRef;
    if (!old || old === product.imageRef) continue;
    const lineRe = new RegExp(`(^\\s*\\(N?'${product.sku}',[^\\r\\n]*?)N?'${old.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'`, 'm');
    if (lineRe.test(sql)) sql = sql.replace(lineRe, `$1N'${product.imageRef}'`);
  }
  const start = sql.indexOf('CASE src.categorySlug');
  const endMarker = "ELSE N'/images/placeholder.svg' END,NULL);";
  const end = sql.indexOf(endMarker, start);
  if (start < 0 || end < 0) throw new Error('Could not find generated sample image CASE in db/setup.sql.');
  const cases = plans.map((plan) => {
    const files = finalSamplesByCategory.get(plan.categorySlug) ?? [];
    const choices = files.map((file, index) => `WHEN ${index + 1} THEN N'/images/products/${file}'`).join(' ');
    return `             WHEN N'${plan.categorySlug}' THEN CASE src.sampleIndex ${choices} END`;
  });
  const replacement = `CASE src.categorySlug\n${cases.join('\n')}\n             `;
  sql = `${sql.slice(0, start)}${replacement}${sql.slice(end)}`;
  fs.writeFileSync(setupSqlPath, sql);
}

function auditFinalRows() {
  const assignmentBySku = progress.assignments;
  const rows = allRows.map((row) => ({ ...row, imageRef: progress.rejected[row.sku]?.previousImageRef ?? assignmentBySku[row.sku]?.imageRef ?? row.imageRef }));
  const byIdentity = new Map();
  const missing = [];
  for (const row of rows) {
    const file = imageFile(row.imageRef);
    if (!file || !fs.existsSync(file) || row.imageRef === '/images/placeholder.svg') {
      missing.push(row.sku);
      continue;
    }
    const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    if (!byIdentity.has(hash)) byIdentity.set(hash, []);
    byIdentity.get(hash).push(row.sku);
  }
  const duplicates = [...byIdentity.values()].filter((skus) => skus.length > 1);
  const unmatched = [...new Set([...missing, ...duplicates.flat()])].sort();
  fs.writeFileSync(path.join(root, 'docs/product-image-unmatched.json'), `${JSON.stringify({ updatedAt: new Date().toISOString(), unmatchedSkus: unmatched, duplicateGroups: duplicates, noPhotoSkus: missing }, null, 2)}\n`);
  console.log(`AUDIT products=${rows.length} duplicates=${duplicates.length} noPhoto=${missing.length}`);
  if (duplicates.length) for (const skus of duplicates) console.log(`DUPLICATE ${skus.join(', ')}`);
  if (missing.length) console.log(`NO PHOTO ${missing.join(', ')}`);
  console.log(`UNMATCHED PRODUCTS ${unmatched.length}: ${unmatched.join(', ')}`);
  return { rows, duplicates, missing };
}

async function main() {
  const rejectArgs = process.argv.slice(2).filter((arg) => arg !== '--dry-run' && arg !== '--reject');
  if (process.argv.includes('--reject')) {
    for (const sku of rejectArgs) {
      const assignment = progress.assignments[sku];
      if (!assignment) continue;
      progress.rejected[sku] = assignment;
      delete progress.assignments[sku];
      delete progress.attempts[sku];
      progress.noPhoto[sku] = 'No reviewed matching image; requires another Openverse result.';
    }
    writeJsonAndMappings();
    const audit = auditFinalRows();
    await createContactSheets(audit.rows);
    saveProgress();
    return;
  }
  const { groups, targets } = sharedRows();
  const initialDuplicates = [...groups.values()].filter((items) => items.length > 1).length;
  console.log(`PRODUCTS ${allRows.length}; shared or missing-photo groups ${initialDuplicates}; products to fetch ${targets.length}.`);
  if (process.argv.includes('--dry-run')) {
    for (const row of targets) console.log(`PLAN ${row.sku} category=${row.categorySlug || 'unmapped'} old=${row.imageRef || '(none)'}`);
    return;
  }

  let pausedForDailyLimit = false;
  for (const row of targets) {
    if (progress.assignments[row.sku]) continue;
    const categoryName = categoryNames.get(row.categorySlug) ?? 'unmapped';
    console.log(`Searching Openverse by subcategory for ${row.sku}: ${categoryName}.`);
    try {
      await downloadCandidate(row);
    } catch (error) {
      if (error instanceof DailyRequestLimitReached) {
        console.log(error.message);
        pausedForDailyLimit = true;
        break;
      }
      throw error;
    }
  }

  writeJsonAndMappings();
  const audit = auditFinalRows();
  await createContactSheets(audit.rows);
  saveProgress();
  console.log(`${pausedForDailyLimit ? 'Paused' : 'Completed'} with ${Object.keys(progress.assignments).length} saved photo assignments and ${Object.keys(progress.noPhoto).length} unresolved items.`);
}

main().catch((error) => {
  console.error(`unique-product-images failed: ${error.message}`);
  process.exitCode = 1;
});
