#!/usr/bin/env node
/**
 * Converts JPG/PNG assets under public/images to WebP for faster page loads.
 * Supports watch mode to auto-convert any newly added/uploaded images.
 *
 * Usage:
 *   npm install --no-save sharp
 *   node scripts/convert-to-webp.mjs                 # One-time conversion
 *   node scripts/convert-to-webp.mjs --watch         # Auto-convert on new uploads
 *   node scripts/convert-to-webp.mjs --watch --rm    # Auto-convert & delete original JPG/PNG
 */
import fs from "node:fs";
import path from "node:path";

const IMAGES_DIR = path.resolve(process.cwd(), "public/images");
const IMAGE_RE = /\.(jpe?g|png)$/i;
const WATCH_MODE = process.argv.includes("--watch") || process.argv.includes("-w");
const REMOVE_ORIGINAL = process.argv.includes("--rm") || process.argv.includes("--remove-original");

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
    } else if (IMAGE_RE.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

async function convertFile(sharp, file) {
  if (!IMAGE_RE.test(file) || !fs.existsSync(file)) return false;
  const target = file.replace(IMAGE_RE, ".webp");
  if (fs.existsSync(target)) return false;

  try {
    await sharp(file).webp({ quality: 82 }).toFile(target);
    console.log(`Converted: ${path.relative(process.cwd(), target)}`);
    if (REMOVE_ORIGINAL) {
      fs.unlinkSync(file);
      console.log(`Removed original: ${path.relative(process.cwd(), file)}`);
    }
    return true;
  } catch (err) {
    console.error(`Failed to convert ${path.relative(process.cwd(), file)}:`, err.message);
    return false;
  }
}

function watchImages(sharp) {
  const pending = new Map();
  console.log(`Watching ${path.relative(process.cwd(), IMAGES_DIR)} for new JPG/PNG uploads... (Ctrl+C to stop)`);

  fs.watch(IMAGES_DIR, { recursive: true }, (_eventType, filename) => {
    if (!filename || !IMAGE_RE.test(filename)) return;
    const fullPath = path.join(IMAGES_DIR, filename);

    // Debounce slightly so partially written uploads finish before conversion
    clearTimeout(pending.get(fullPath));
    pending.set(
      fullPath,
      setTimeout(() => {
        pending.delete(fullPath);
        convertFile(sharp, fullPath);
      }, 300),
    );
  });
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
    if (await convertFile(sharp, file)) converted += 1;
  }
  console.log(`Done. Converted ${converted} image(s) to WebP.`);

  if (WATCH_MODE) {
    watchImages(sharp);
  }
}

main();
