import sharp from "sharp";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const srcDir = path.join(root, "public/works");
const backupDir = path.join(root, "originals");
const thumbDir = path.join(srcDir, "thumbnails");
const fullDir = path.join(srcDir, "full");

const THUMB_WIDTH = 800;
const FULL_WIDTH = 2400;
const THUMB_QUALITY = 75;
const FULL_QUALITY = 82;

// Ensure output dirs
fs.mkdirSync(thumbDir, { recursive: true });
fs.mkdirSync(fullDir, { recursive: true });
fs.mkdirSync(backupDir, { recursive: true });

const files = fs.readdirSync(srcDir).filter((f) => {
  const ext = path.extname(f).toLowerCase();
  return [".jpg", ".jpeg", ".png", ".tif", ".tiff"].includes(ext);
});

console.log(`Found ${files.length} images to process\n`);

let totalOriginal = 0;
let totalThumb = 0;
let totalFull = 0;
let processed = 0;
let errors = 0;

for (const file of files) {
  const srcPath = path.join(srcDir, file);
  const name = path.parse(file).name;
  const ext = path.parse(file).ext.toLowerCase();
  const originalSize = fs.statSync(srcPath).size;
  totalOriginal += originalSize;

  process.stdout.write(`[${++processed}/${files.length}] ${file} (${(originalSize / 1024 / 1024).toFixed(1)}MB) → `);

  try {
    let pipeline = sharp(srcPath);

    // Generate thumbnail
    const thumbPath = path.join(thumbDir, `${name}.webp`);
    await pipeline
      .clone()
      .resize(THUMB_WIDTH, undefined, { withoutEnlargement: true })
      .webp({ quality: THUMB_QUALITY })
      .toFile(thumbPath);
    const thumbSize = fs.statSync(thumbPath).size;
    totalThumb += thumbSize;
    process.stdout.write(`thumb:${(thumbSize / 1024).toFixed(0)}KB `);

    // Generate full optimized (in root of works/)
    const fullPath = path.join(srcDir, `${name}.webp`);
    await sharp(srcPath)
      .resize(FULL_WIDTH, undefined, { withoutEnlargement: true })
      .webp({ quality: FULL_QUALITY })
      .toFile(fullPath);
    const fullSize = fs.statSync(fullPath).size;
    totalFull += fullSize;
    process.stdout.write(`full:${(fullSize / 1024).toFixed(0)}KB `);

    // Move original to backup
    fs.renameSync(srcPath, path.join(backupDir, file));

    console.log("✓");
  } catch (err) {
    errors++;
    console.log(`✗ ${err.message}`);
  }
}

console.log(`\n========== Summary ==========`);
console.log(`Processed: ${processed - errors}/${files.length} (${errors} errors)`);
console.log(`Original total: ${(totalOriginal / 1024 / 1024).toFixed(0)} MB`);
console.log(`Thumbnails:     ${(totalThumb / 1024 / 1024).toFixed(1)} MB`);
console.log(`Full optimized: ${(totalFull / 1024 / 1024).toFixed(1)} MB`);
console.log(`Total savings:  ${((1 - (totalThumb + totalFull) / totalOriginal) * 100).toFixed(0)}%`);
