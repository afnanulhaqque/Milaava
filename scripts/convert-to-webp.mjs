#!/usr/bin/env node
/**
 * Converts JPG/PNG assets under public/images to WebP for faster page loads.
 * Usage:
 *   npm install --no-save sharp
 *   node scripts/convert-to-webp.mjs
 */
import fs from "node:fs";
import path from "node:path";

const IMAGES_DIR = path.resolve(process.cwd(), "public/images");

async function loadSharp() {
  try {
    const mod = await import("sharp");
    return mod.default;
  } catch {
    console.error("Please install sharp first: npm install --no-save sharp");
    process.exit(1);
  }
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (/\.(jpe?g|png)$/i.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

async function main() {
  if (!fs.existsSync(IMAGES_DIR)) {
    console.log("No public/images directory found.");
    return;
  }
  const sharp = await loadSharp();
  const files = walk(IMAGES_DIR);
  let converted = 0;

  for (const file of files) {
    const target = file.replace(/\.(jpe?g|png)$/i, ".webp");
    if (fs.existsSync(target)) continue;
    await sharp(file).webp({ quality: 82 }).toFile(target);
    converted += 1;
    console.log(`Converted: ${path.relative(process.cwd(), target)}`);
  }
  console.log(`Done. Converted ${converted} image(s) to WebP.`);
}

main();
