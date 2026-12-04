#!/usr/bin/env node
// Image rule for this site: every photo served from public/ is WebP, no wider than MAX_WIDTH,
// with metadata stripped. See docs/IMAGES.md.
//
//   node scripts/images.mjs            convert any JPG/PNG/TIFF/HEIC in public/ to WebP
//   node scripts/images.mjs --staged   same, for files staged in git only (used by the pre-commit hook)
//   node scripts/images.mjs check      fail if any image breaks the rule (pre-push hook and `pnpm build`)
//
// Conversion needs cwebp (brew install webp) and macOS sips; `check` needs only Node, so it runs on Vercel.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, openSync, readSync, closeSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PUBLIC = join(ROOT, 'public');
const SRC = join(ROOT, 'src');

const MAX_WIDTH = 2400; // widest export the site uses (full-bleed hero at 2x)
const MAX_BYTES = 600 * 1024;
const QUALITY = 80;
const CONVERTIBLE = new Set(['.jpg', '.jpeg', '.png', '.tif', '.tiff', '.heic', '.heif']);
const RASTER = new Set([...CONVERTIBLE, '.webp', '.gif', '.avif', '.bmp']);
const REF_EXTS = new Set(['.astro', '.ts', '.tsx', '.js', '.mjs', '.css', '.md', '.mdx', '.json', '.html']);

// Files kept in their original format on purpose (paths relative to public/).
const KEEP_ORIGINAL = new Set([
  'media/site/seth-erik-headshot.jpg', // press download: JPG opens everywhere (Word, email, CMSs)
]);

const rel = (p) => relative(PUBLIC, p);
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);

function webpWidth(file) {
  const fd = openSync(file, 'r');
  const b = Buffer.alloc(30);
  readSync(fd, b, 0, 30, 0);
  closeSync(fd);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return 1 + b.readUIntLE(24, 3);
  if (chunk === 'VP8L') return 1 + (((b[22] & 0x3f) << 8) | b[21]);
  if (chunk === 'VP8 ') return b.readUInt16LE(26) & 0x3fff;
  return null;
}

function check() {
  const problems = [];
  for (const file of walk(PUBLIC)) {
    const ext = extname(file).toLowerCase();
    if (!RASTER.has(ext)) continue;
    const r = rel(file);
    const size = statSync(file).size;
    if (ext !== '.webp' && !KEEP_ORIGINAL.has(r)) problems.push(`${r}: not WebP (run \`pnpm images\`)`);
    if (ext === '.webp') {
      const w = webpWidth(file);
      if (w === null) problems.push(`${r}: not a valid WebP file`);
      else if (w > MAX_WIDTH) problems.push(`${r}: ${w}px wide, max is ${MAX_WIDTH}px`);
    }
    if (size > MAX_BYTES) problems.push(`${r}: ${Math.round(size / 1024)} KB, max is ${MAX_BYTES / 1024} KB`);
  }
  if (problems.length) {
    console.error(`Image check failed:\n  ${problems.join('\n  ')}`);
    process.exit(1);
  }
  console.log('Image check passed: every image in public/ is optimized WebP.');
}

function need(cmd) {
  try { execFileSync('which', [cmd], { stdio: 'ignore' }); }
  catch { console.error(`Missing ${cmd}. Install it with: brew install webp`); process.exit(1); }
}

function convert(file) {
  const out = file.slice(0, -extname(file).length) + '.webp';
  if (existsSync(out)) {
    console.error(`Skipped ${rel(file)}: ${rel(out)} already exists. Rename or remove one of them.`);
    return null;
  }
  const tmp = mkdtempSync(join(tmpdir(), 'img-'));
  try {
    // sips reads every format macOS does (HEIC, TIFF) and applies EXIF rotation; cwebp gets a clean PNG.
    const png = join(tmp, 'in.png');
    execFileSync('sips', ['-s', 'format', 'png', file, '--out', png], { stdio: 'ignore' });
    const width = Number(execFileSync('sips', ['-g', 'pixelWidth', png]).toString().match(/pixelWidth: (\d+)/)[1]);
    const args = ['-quiet', '-q', String(QUALITY), '-m', '6', '-sharp_yuv', '-metadata', 'none'];
    if (width > MAX_WIDTH) args.push('-resize', String(MAX_WIDTH), '0');
    execFileSync('cwebp', [...args, png, '-o', out]);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  const before = statSync(file).size, after = statSync(out).size;
  rmSync(file);
  console.log(`${rel(file)} → ${rel(out)}  ${Math.round(before / 1024)} KB → ${Math.round(after / 1024)} KB`);
  return out;
}

// Point code at the new file: "/media/x.jpg" becomes "/media/x.webp" anywhere under src/.
function rewriteRefs(pairs) {
  const touched = [];
  for (const file of walk(SRC)) {
    if (!REF_EXTS.has(extname(file))) continue;
    const text = readFileSync(file, 'utf8');
    let next = text;
    for (const [from, to] of pairs) next = next.split(from).join(to);
    if (next !== text) { writeFileSync(file, next); touched.push(file); }
  }
  return touched;
}

// Same rewrite, applied to the staged copy of each file under src/ so a commit picks up only the
// reference change, never the unstaged edits sitting in the working tree.
function rewriteIndexRefs(pairs) {
  const git = (args, input) => execFileSync('git', args, { cwd: ROOT, input });
  const touched = [];
  const entries = git(['ls-files', '--stage', '-z', '--', relative(ROOT, SRC)]).toString().split('\0').filter(Boolean);
  for (const entry of entries) {
    const [meta, path] = entry.split('\t');
    const [mode, sha] = meta.split(' ');
    if (!REF_EXTS.has(extname(path))) continue;
    const text = git(['cat-file', 'blob', sha]).toString('utf8');
    let next = text;
    for (const [from, to] of pairs) next = next.split(from).join(to);
    if (next === text) continue;
    const blob = git(['hash-object', '-w', '--stdin'], next).toString().trim();
    git(['update-index', '--cacheinfo', `${mode},${blob},${path}`]);
    touched.push(path);
  }
  return touched;
}

function optimize(staged) {
  let files;
  if (staged) {
    const out = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=AM', '-z'], { cwd: ROOT }).toString();
    files = out.split('\0').filter(Boolean).map((f) => join(ROOT, f)).filter((f) => f.startsWith(PUBLIC + '/'));
  } else {
    files = walk(PUBLIC);
  }
  files = files.filter((f) => CONVERTIBLE.has(extname(f).toLowerCase()) && !KEEP_ORIGINAL.has(rel(f)));
  if (!files.length) return;

  need('cwebp');
  const pairs = [];
  const created = [];
  for (const f of files) {
    const out = convert(f);
    if (!out) continue;
    created.push([f, out]);
    pairs.push(['/' + rel(f), '/' + rel(out)]);
  }
  const touched = rewriteRefs(pairs);
  touched.forEach((f) => console.log(`updated references in ${relative(ROOT, f)}`));

  if (staged && created.length) {
    const git = (...a) => execFileSync('git', a, { cwd: ROOT });
    for (const [from, to] of created) {
      git('rm', '--cached', '--quiet', '--', relative(ROOT, from));
      git('add', '--', relative(ROOT, to));
    }
    rewriteIndexRefs(pairs).forEach((p) => console.log(`staged reference update in ${p}`));
  }
}

const arg = process.argv[2];
if (arg === 'check') check();
else { optimize(arg === '--staged'); check(); }
