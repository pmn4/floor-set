/**
 * GitHub Pages hosts the TalktoFit `data/` folder at the site root
 * (`catalog.json`, `clips/`, `rigs/`, `skins/`, `equipment/`) with
 * `Access-Control-Allow-Origin: *`. The `/data/` path 404s.
 *
 * The full asset tree is ~300 MB, so Floor Set loads clips from Pages
 * instead of packing them into the Grok Build upload.
 */
export const EXERCISE_DATA_BASE = (
  import.meta.env.VITE_EXERCISE_DATA ?? 'https://cihataykas.github.io/talktofit-3d-exercises'
).replace(/\/$/, '')
