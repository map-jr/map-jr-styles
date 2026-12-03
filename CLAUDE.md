# Working in map-jr-styles

- Read the README first: how the styles are built (`styles/src/*.json` and `styles/*.mjs` into `dist/`), released and
  edited. `dist/` is committed: run `pnpm run build` after each change, and `pnpm run check && pnpm test` before a commit.
- A change to the look of Elevation: read [docs/cartography.md](docs/cartography.md), which has the rules of its design,
  the audit, and what is left to do. A light color goes in `styles/src/elevation.json` and its dark color in `PAIRS` of
  `styles/elevation.mjs`; `pnpm run apply-edit <saved.json>` writes an edited built style back to both.
- To see a change: put the `dist/` of `@map-jr/map-jr-gl` from npm in `test/lib/` (see "Preview" in the README), then
  `pnpm run compare [places or tags]` (before and after, at the places of `test/catalog.json`), `pnpm run audit`, and
  `pnpm run demo` for the interactive page. The reports are in `test/shots/` (not committed).
- The docs of Map Jr. GL are in its package (`docs/`), and at `https://map-jr.org/llms.txt`.
- Write in the plain style of the README and the changelog: short sentences, plain words, the reason for a choice.
