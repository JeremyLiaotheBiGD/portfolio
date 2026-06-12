import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const worksDir = path.join(root, "public/works");
const contentDir = path.join(root, "content/works");

// Get all image files
const allFiles = fs.readdirSync(worksDir);
const imageFiles = allFiles.filter((f) =>
  /\.(jpg|jpeg|png|webp)$/i.test(f)
);

// Find existing MDX image references
const existingImages = new Set();
const mdxFiles = fs
  .readdirSync(contentDir)
  .filter((f) => f.endsWith(".mdx") || f.endsWith(".md"));

for (const mdxFile of mdxFiles) {
  const raw = fs.readFileSync(path.join(contentDir, mdxFile), "utf-8");
  const { data } = matter(raw);
  if (data.image) {
    const filename = data.image.replace("/works/", "");
    existingImages.add(filename);
  }
}

// Filter to images without MDX
const missing = imageFiles.filter((f) => !existingImages.has(f));

console.log(`Total images: ${imageFiles.length}`);
console.log(`Already have MDX: ${existingImages.size}`);
console.log(`Missing MDX: ${missing.length}`);

// Helper: create a readable title from filename
function filenameToTitle(filename) {
  const base = path.parse(filename).name; // e.g. "DSC_5285_1"
  return base
    .replace(/^DSC[ _]/i, "")
    .replace(/_/g, " ")
    .trim();
}

// Generate MDX for each missing image
let created = 0;
for (const img of missing) {
  const slug = path
    .parse(img)
    .name.toLowerCase()
    .replace(/_/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const title = filenameToTitle(img) || slug;

  const frontmatter = `---
title: "${title}"
medium: "Photography"
year: 2024
dimensions: "Digital"
image: "/works/${img}"
---`;

  const filePath = path.join(contentDir, `${slug}.mdx`);
  fs.writeFileSync(filePath, frontmatter + "\n");
  console.log(`  Created: ${slug}.mdx  →  ${img}`);
  created++;
}

console.log(`\nDone! Created ${created} MDX files.`);
