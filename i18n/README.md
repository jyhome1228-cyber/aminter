# AM INTERNATIONAL multilingual site

- Korean HTML pages at the repository root are the canonical content source.
- `en/`, `zh/` (Simplified Chinese), and `ja/` contain static, independently crawlable equivalents. The language selector preserves the current page, query parameters and anchor.
- Edit Korean page text and add or adjust matching entries in `i18n/translations.json`, then run `python3 scripts/build-locales.py` from the root (Python 3 + lxml).
- The generator checks for untranslated Korean text, produces locale-specific JavaScript and Firebase form labels, sets reciprocal hreflang/canonical/OG locale, and regenerates the sitemap.
- ASKRÁ uses three approved original packshots in `assets/v2/catalog-askra-*.webp`: organic bottle and box photographs (one product, two gallery views), and one early-harvest bottle photograph (a separate product). The two ASKRÁ oils are displayed as catalog products, not described as owned trademarks.
- No changes to site-motion.js or site-motion.css, CSS source styles.css, Firestore data schema or admin files.
