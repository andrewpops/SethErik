# Images

**Rule:** every image in `public/` is WebP, at most 2400px wide and 600 KB, with metadata stripped. The one exception is the press headshot (`public/media/site/seth-erik-headshot.jpg`), kept as JPG because it is a download and JPG opens everywhere. Exceptions live in `KEEP_ORIGINAL` in `scripts/images.mjs`.

## Adding a photo

Drop the JPG, PNG, TIFF or HEIC into `public/` and reference it in code as usual. On `git commit` the pre-commit hook:

1. converts it to WebP (quality 80, sharp YUV, metadata stripped, scaled down to 2400px wide if bigger),
2. deletes the original and stages the `.webp` in its place,
3. rewrites references under `src/` from `.jpg`/`.png` to `.webp`.

To do it before committing: `pnpm images`.

For photos used with `<Pic>`, export the fixed widths the component expects (`{id}-600.webp`, `{id}-1200.webp`, …; see `src/components/Pic.astro`). The hook converts formats; it does not make responsive widths.

## Guards

| When | What runs | Effect |
|---|---|---|
| `git commit` | `.githooks/pre-commit` → `scripts/images.mjs --staged` | converts staged photos, then checks |
| `git push` | `.githooks/pre-push` → `scripts/images.mjs check` | blocks the push if any image breaks the rule |
| `pnpm build` (local and Vercel) | `scripts/images.mjs check` | fails the build, so a bad image cannot deploy |

The hooks are switched on by `pnpm install` (`prepare` sets `core.hooksPath` to `.githooks`). Conversion needs `cwebp` (`brew install webp`) and macOS `sips`; the check needs only Node.

## Audit, 2026-12-03

All 76 site photos were already WebP at fixed widths (largest 369 KB). Re-encoding the biggest ones saved only 3–5%, not worth the generation loss, so they were left as they are.
