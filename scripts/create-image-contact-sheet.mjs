import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const products = JSON.parse(fs.readFileSync("src/data/products.json", "utf8"));
const reviewedFiles = new Set([
  "sofa-haven-grey.jpg", "coffee-table-sunlit.jpg", "lounge-chair-fern.jpg",
  "accent-chair-white.jpg", "ottoman-tufted.jpg", "recliner-brown.jpg",
  "tv-stand-walnut.jpg", "sofa-cove-black.jpg", "loveseat-modern-grey.jpg",
  "bed-haven-platform.jpg", "nightstand-luna.jpg", "mattress-cloud.jpg",
  "wardrobe-haven.jpg", "dresser-drift.jpg", "headboard-haven.jpg",
  "bedroom-set-serene.jpg", "dining-table-harbor.jpg", "dining-chair-form.jpg",
  "bar-stool-alto.jpg", "buffet-harbor.jpg", "dining-set-costa.jpg",
  "office-desk-pro.jpg", "office-chair-ergon.jpg", "outdoor-sofa-palma.jpg",
  "outdoor-set-palma.jpg",
  "floor-lamp-arc.jpg", "floor-lamp-modern.jpg",
  "kitchen-island-nook-reviewed.jpg", "bookcase-rook.jpg", "office-set-rooke.jpg", "floor-mirror-hollywood.jpg",
]);
const items = products
  .filter((product) => product.imageRef && reviewedFiles.has(path.basename(product.imageRef)))
  .map((product) => ({ name: product.sku, file: path.join("public", product.imageRef) }));

for (const [name, file] of [
  ["SKU-CT-101", "coffee-table-settee.jpg"],
  ["SKU-CT-102", "coffee-table-oslo.jpg"],
  ["SKU-CT-103", "coffee-table-rustic.jpg"],
]) {
  items.push({ name, file: path.join("public/images/products", file) });
}

const cellWidth = 220;
const cellHeight = 170;
const columns = 5;
const rows = Math.ceil(items.length / columns);
const layers = [];

for (let index = 0; index < items.length; index += 1) {
  const item = items[index];
  const left = (index % columns) * cellWidth;
  const top = Math.floor(index / columns) * cellHeight;
  const thumbnail = await sharp(item.file)
    .resize(200, 130, { fit: "cover" })
    .jpeg({ quality: 78 })
    .toBuffer();

  layers.push({ input: thumbnail, left: left + 10, top: top + 8 });
  const label = Buffer.from(
    `<svg width="${cellWidth}" height="24"><rect width="100%" height="100%" fill="white"/><text x="10" y="17" font-family="Arial" font-size="13" fill="#222">${item.name}</text></svg>`,
  );
  layers.push({ input: label, left, top: top + 140 });
}

await sharp({
  create: {
    width: columns * cellWidth,
    height: rows * cellHeight,
    channels: 3,
    background: "#eee",
  },
})
  .composite(layers)
  .jpeg({ quality: 86 })
  .toFile("docs/image-contact-sheet.jpg");

console.log(`Created contact sheet for ${items.length} reviewed catalog photos.`);

