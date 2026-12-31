import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const imageSources = {
  livingA: '1555041469-a586c61ea9bc', livingB: '1494438639946-1ebd1d20bf85', livingC: '1616486029423-aaa4789e8c9a', livingD: '1618221195710-dd6b41faaea6',
  bedroomA: '1505693416388-ac5ce068fe85', bedroomB: '1616594039964-ae9021a400a0', bedroomC: '1615874959474-d609969a20ed',
  diningA: '1600210492486-724fe5c67fb0', diningB: '1517248135467-4c7edcad34c4', diningC: '1600566753086-00f18fb6b3ea',
  officeA: '1497366754035-f200968a6e72', officeB: '1497366811353-6870744d04b2', outdoorA: '1470770841072-f978cf4d019e',
  decorA: '1616486338812-3dadae4b4ace', mirrorA: '1600607687939-ce8a6c25118c', lightA: '1507473885765-e6ed057f782c',
};
const categories = {
  'coffee-tables':'livingA','lounge-chairs':'livingC','accent-chairs':'livingC','ottomans':'livingD','recliners':'livingC','sofas':'livingA','love-seats':'livingA','side-tables':'livingB','tv-stands':'livingB','room-dividers':'livingD',
  beds:'bedroomA','bunk-beds':'bedroomB',headboards:'bedroomB',nightstands:'bedroomC',dressers:'bedroomC',wardrobes:'bedroomA','vanity-sets':'bedroomC',mattresses:'bedroomA',bedding:'bedroomC',
  'dining-sets':'diningA','dining-tables':'diningA','dining-chairs':'diningB','bar-stools':'diningB','buffets-sideboards':'diningC','bar-carts':'diningC','wine-racks':'diningC','kitchen-carts':'diningC',
  'office-desks':'officeA','office-chairs':'officeB',bookcases:'officeA','filing-cabinets':'officeB','office-storage':'officeA',
  'patio-sets':'outdoorA','outdoor-seating':'outdoorA','outdoor-tables':'outdoorA','outdoor-decor':'outdoorA',
  'entry-benches':'livingB',consoles:'livingB','shoe-racks':'livingB','coat-racks':'livingB',rugs:'decorA','wall-art':'decorA',vases:'decorA',planters:'decorA',clocks:'decorA',baskets:'decorA',
  'wall-mirrors':'mirrorA','floor-mirrors':'mirrorA',chandeliers:'lightA','table-lamps':'lightA','floor-lamps':'lightA',pendants:'lightA',
};
const photo = key => `https://images.unsplash.com/photo-${imageSources[key]}?auto=format&fit=crop&w=900&q=76`;
const publicRoot = path.join(root, 'public', 'images');
const mkdir = p => fs.mkdirSync(path.dirname(p), { recursive: true });
function download(url, dest) {
  mkdir(dest);
  const result = spawnSync('curl.exe', ['-L', '--fail', '--silent', '--show-error', url, '-o', dest], { stdio: 'inherit' });
  if (result.status !== 0 || !fs.existsSync(dest) || fs.statSync(dest).size < 1000) throw new Error(`Download failed: ${url}`);
}

const assetForSlug = {};
for (const [slug, key] of Object.entries(categories)) {
  const url = photo(key);
  const dest = path.join(publicRoot, 'products', `${slug}.jpg`);
  download(url, dest);
  assetForSlug[slug] = `/images/products/${slug}.jpg`;
}

function copyFromSource(key, folder, name) {
  const dest = path.join(publicRoot, folder, `${name}.jpg`);
  download(photo(key), dest);
  return `/images/${folder}/${name}.jpg`;
}

const categoryPhotos = {};
for (const [slug, key] of Object.entries({
  'living-room':'livingA', bedroom:'bedroomA', 'dining-kitchen':'diningA', office:'officeA', outdoor:'outdoorA', entryway:'livingB', decor:'decorA', mirrors:'mirrorA', lighting:'lightA', 'new-launch':'livingC', sofas:'livingA', sale:'diningB',
})) categoryPhotos[slug] = copyFromSource(key, 'categories', slug);

const categoriesJsonPath = path.join(root, 'src/data/categories.json');
const categoriesJson = JSON.parse(fs.readFileSync(categoriesJsonPath, 'utf8'));
for (const category of categoriesJson) if (category.promo) category.promo.image = copyFromSource(({ 'living-room':'livingA', bedroom:'bedroomA', 'dining-kitchen':'diningA', office:'officeA', outdoor:'outdoorA', entryway:'livingB', decor:'decorA', mirrors:'mirrorA', lighting:'lightA', sale:'diningB' })[category.slug] ?? 'livingA', 'menu', category.slug);
fs.writeFileSync(categoriesJsonPath, `${JSON.stringify(categoriesJson, null, 2)}\n`);

const hero = JSON.parse(fs.readFileSync(path.join(root, 'src/data/hero-slides.json'), 'utf8'));
for (let i = 0; i < hero.length; i++) {
  const img = copyFromSource(['livingA','bedroomA','diningB'][i], 'hero', `slide-${i + 1}`);
  hero[i].desktopImage = img;
  hero[i].mobileImage = img;
}
fs.writeFileSync(path.join(root, 'src/data/hero-slides.json'), `${JSON.stringify(hero, null, 2)}\n`);

const tiles = JSON.parse(fs.readFileSync(path.join(root, 'src/data/category-tiles.json'), 'utf8'));
for (const tile of tiles) {
  const slug = tile.href.split('/').at(-1);
  tile.image = categoryPhotos[slug] ?? categoryPhotos['living-room'];
}
fs.writeFileSync(path.join(root, 'src/data/category-tiles.json'), `${JSON.stringify(tiles, null, 2)}\n`);

const promoPath = path.join(root, 'src/data/promotions.json');
const promos = JSON.parse(fs.readFileSync(promoPath, 'utf8'));
promos.collectionBanner.image = copyFromSource('livingD', 'banner', 'everyday-living');
for (let i = 0; i < promos.setBanners.length; i++) promos.setBanners[i].image = copyFromSource(['livingA','bedroomA','diningA','officeA'][i], 'sets', ['living-room','bedroom','dining','office'][i]);
fs.writeFileSync(promoPath, `${JSON.stringify(promos, null, 2)}\n`);

const blogs = JSON.parse(fs.readFileSync(path.join(root, 'src/data/blogs.json'), 'utf8'));
for (let i = 0; i < blogs.length; i++) blogs[i].image = copyFromSource(['livingD','diningA','bedroomC'][i], 'blogs', `blog-${i + 1}`);
fs.writeFileSync(path.join(root, 'src/data/blogs.json'), `${JSON.stringify(blogs, null, 2)}\n`);

const instagram = JSON.parse(fs.readFileSync(path.join(root, 'src/data/instagram.json'), 'utf8'));
for (let i = 0; i < instagram.length; i++) instagram[i].image = copyFromSource(['livingA','livingB','bedroomC','diningA','officeA','decorA','outdoorA','lightA'][i], 'instagram', `post-${i + 1}`);
fs.writeFileSync(path.join(root, 'src/data/instagram.json'), `${JSON.stringify(instagram, null, 2)}\n`);

const productsPath = path.join(root, 'src/data/products.json');
const extras = JSON.parse(fs.readFileSync(path.join(root, 'src/data/product-category-extras.json'), 'utf8'));
const extrasBySku = new Map(extras.map(row => [row.sku, row.categories[0]]));
const categoryByType = { 'Bedroom Set':'beds', 'Kitchen Island':'kitchen-carts', 'Office Set':'office-storage', 'Wall Shelf':'wall-art' };
const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
for (const product of products) product.imageRef = assetForSlug[extrasBySku.get(product.sku) ?? categoryByType[product.productType] ?? 'sofas'];
fs.writeFileSync(productsPath, `${JSON.stringify(products, null, 2)}\n`);

const testimonialsPathJson = path.join(root, 'src/data/testimonials.json');
const testimonialsData = JSON.parse(fs.readFileSync(testimonialsPathJson, 'utf8'));
for (const item of testimonialsData) item.avatar = '';
fs.writeFileSync(testimonialsPathJson, `${JSON.stringify(testimonialsData, null, 2)}\n`);

const sampleProductsPath = path.join(root, 'src/lib/sample-products.ts');
let sampleSource = fs.readFileSync(sampleProductsPath, 'utf8');
sampleSource = sampleSource.replace("imageRef: '/images/placeholder.svg',", 'imageRef: `/images/products/${plan.categorySlug}.jpg`,');
fs.writeFileSync(sampleProductsPath, sampleSource);

const imageSql = `-- Safe, repeatable product image path update. Keeps all product and order data.\n;WITH ChildImage AS (\n  SELECT pc.productId, MIN(c.slug) AS categorySlug\n  FROM ProductCategories pc JOIN Categories c ON c.id = pc.categoryId\n  WHERE c.parentId IS NOT NULL AND c.slug IN (${Object.keys(categories).map(slug => `N'${slug}'`).join(', ')})\n  GROUP BY pc.productId\n)\nUPDATE p\nSET imageRef = CONCAT(N'/images/products/', COALESCE(ci.categorySlug,\n  CASE root.slug WHEN N'bedroom' THEN N'beds' WHEN N'dining-kitchen' THEN N'kitchen-carts'\n    WHEN N'office' THEN N'office-storage' WHEN N'decor' THEN N'wall-art' ELSE N'sofas' END), N'.jpg')\nFROM Products p\nJOIN Categories root ON root.id = p.categoryId\nLEFT JOIN ChildImage ci ON ci.productId = p.id;\nGO\n`;
fs.writeFileSync(path.join(root, 'db/update-product-image-paths.sql'), `-- Run against FurnitureShop after setup.sql to update existing product image paths.\nUSE FurnitureShop;\nGO\n${imageSql}`);

const setupPath = path.join(root, 'db/setup.sql');
let setupSql = fs.readFileSync(setupPath, 'utf8');
setupSql = setupSql.replaceAll("'/images/placeholder.svg'", "'/images/products/sofas.jpg'");
setupSql = setupSql.replaceAll("N'/images/placeholder.svg'", "N'/images/products/sofas.jpg'");
for (const product of products) {
  const escapedSku = product.sku.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  setupSql = setupSql.replace(new RegExp(`(^[^\\r\\n]*'${escapedSku}'[^\\r\\n]*?)'/images/products/sofas\\.jpg'`, 'm'), `$1'${product.imageRef}'`);
}
setupSql = setupSql.replace("N'/images/products/sofas.jpg',NULL);", "CONCAT(N'/images/products/',sp.categorySlug,N'.jpg'),NULL);");
if (!setupSql.includes(imageSql.trim().split('\n')[0])) {
  const marker = "AND NOT EXISTS (SELECT 1 FROM ProductCategories pc WHERE pc.productId=p.id AND pc.categoryId=c.id);\nGO\n\n--";
  const lastIndex = setupSql.lastIndexOf(marker);
  if (lastIndex < 0) throw new Error('Could not locate product-category seed end in setup.sql');
  const insertAt = lastIndex + marker.length - 2;
  setupSql = `${setupSql.slice(0, insertAt)}\n\n${imageSql}${setupSql.slice(insertAt)}`;
}
fs.writeFileSync(setupPath, setupSql);

const testimonialsPath = path.join(root, 'src/components/home/Testimonials.tsx');
let testimonialsComponent = fs.readFileSync(testimonialsPath, 'utf8');
testimonialsComponent = testimonialsComponent.replace(/<img\s+src=\{t\.avatar\}[\s\S]*?className="h-10 w-10 rounded-full border border-brand-border object-cover"\s*\/>/,
  '<span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-border bg-brand-cream text-xs font-semibold text-brand-walnut">{t.name.split(/\\s+/).map(part => part[0]).slice(0, 2).join(\'\')}</span>');
fs.writeFileSync(testimonialsPath, testimonialsComponent);

const sourceBySlug = Object.fromEntries(Object.entries(categories).map(([slug,key]) => [slug, photo(key)]));
const placementCredits = [];
function addCredit(localPath, key) { placementCredits.push(`| \`public${localPath}\` | ${photo(key)} |`); }
for (const [slug,key] of Object.entries({ 'living-room':'livingA', bedroom:'bedroomA', 'dining-kitchen':'diningA', office:'officeA', outdoor:'outdoorA', entryway:'livingB', decor:'decorA', mirrors:'mirrorA', lighting:'lightA', 'new-launch':'livingC', sofas:'livingA', sale:'diningB' })) addCredit(`/images/categories/${slug}.jpg`, key);
for (const slug of Object.keys(categories)) addCredit(`/images/menu/${slug}.jpg`, categories[slug]);
for (let i = 0; i < 3; i++) addCredit(`/images/hero/slide-${i + 1}.jpg`, ['livingA','bedroomA','diningB'][i]);
addCredit('/images/banner/everyday-living.jpg','livingD');
for (let i=0;i<4;i++) addCredit(`/images/sets/${['living-room','bedroom','dining','office'][i]}.jpg`, ['livingA','bedroomA','diningA','officeA'][i]);
for (let i=0;i<3;i++) addCredit(`/images/blogs/blog-${i+1}.jpg`, ['livingD','diningA','bedroomC'][i]);
for (let i=0;i<8;i++) addCredit(`/images/instagram/post-${i+1}.jpg`, ['livingA','livingB','bedroomC','diningA','officeA','decorA','outdoorA','lightA'][i]);
const credits = [
  '# Image credits', '',
  'All downloaded stock photos below are from Unsplash and used under the [Unsplash License](https://unsplash.com/license), which permits free commercial use. Files were downloaded as 900px JPEGs at quality 76 to keep the local assets small. Each product subcategory has one photo; products in that subcategory reuse it.', '',
  '## Product subcategories', '', '| Subcategory | Local file | Source URL |', '|---|---|---|',
  ...Object.keys(categories).map(slug => `| ${slug} | \`public${assetForSlug[slug]}\` | ${sourceBySlug[slug]} |`), '',
  '## Homepage, menu, and editorial placements', '',
  '| Local file | Source URL |', '|---|---|', ...placementCredits, '',
  'Testimonial avatars use initials and have no image asset.', ''
].join('\n');
fs.writeFileSync(path.join(root, 'docs/image-credits.md'), credits);

console.log(`Assigned images to ${Object.keys(categories).length} product subcategories and all editorial slots.`);
