# Fonts are now bundled in the code

Date: 2026-11-29. From Ajmal's side.

Ajmal approved: fonts are now bundled in the code instead of downloaded from Google.

Why: production builds on Vercel failed three times today because the build could not download fonts from fonts.gstatic.com (next/font/google). The site stayed up on the previous build.

What changed (branch `bundle-fonts`):
- `package.json`: added `@fontsource/*` 5.3.0 for the same six families.
- `app/layout.tsx`: removed `next/font/google`, imports the matching `@fontsource` weight CSS files instead.
- `app/globals.css`: defines `--font-playfair`, `--font-barlow`, `--font-dm-sans`, `--font-vazir`, `--font-amiri`, `--font-markazi` in `:root`.

Same families and weights as before. Checked on the preview in English and Dari.
