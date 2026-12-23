# Release

A release is a pull request that changes `"version"` in `package.json` and adds the section of that version to
[CHANGELOG.md](../CHANGELOG.md). Merging it runs the workflow `Release`: it uploads the styles to `/<major>/`, publishes
`@map-jr/styles` to npm, pushes the tag `v<version>`, and makes the GitHub release with the section as its text and
`dist/` as a zip. Nobody pushes a tag or makes a release by hand. A release replaces the styles of its major version:
`1.3.0` writes `/1/`, and `2.0.0` writes `/2/` and leaves `/1/` as it was.

1. **Check `main`.** The workflow `build` is green for the commit to release.
2. **Choose the version.**
   - A fix that adds nothing (a color, a wrong filter, the docs of the package) increases the third number.
   - A change that adds to a map without breaking it (a new layer, style or global state property) increases the second
     number.
   - A change that breaks a map (a layer id renamed or removed, a global state property changed, a newer Map Jr. GL
     needed) increases the first number. Its section in the changelog starts with "Breaking changes", which says what
     stopped working and what to do instead.
3. **Open the pull request of the release.** On a branch from `main`, set `"version"` in `package.json`, and add
   `## 1.3.0 (2026-11-20)` at the top of `CHANGELOG.md`, with what changed since the last release. Then:

   ```bash
   pnpm run build && pnpm run check && pnpm test && pnpm run test:package
   ```

4. **Merge it** when CI passes, and follow the workflow `Release` in the Actions tab.
5. **Check the release.** `curl https://styles.map-jr.org/1/version.json` gives `{"version":"1.3.0","commit":"…"}`,
   and `npm view @map-jr/styles@1.3.0 version` gives `1.3.0`. The edge has the new styles within 5 minutes; a browser
   that has the last release gets the new one within a day.

A section whose heading says `(unreleased)` is not released. The workflow stops, and uploads nothing, when the
changelog has no section for the version, when `/<major>/` has the same release from another commit or a newer
release, or when npm has the version and the tag `v<version>` does not exist. A run that stopped after the upload can
be run again from the Actions tab (**Run workflow** on `main`): it does only what is left. To undo a release, release
the earlier state as a newer version. `node scripts/publish.mjs --dry-run` lists the files that a release uploads.
Each upload also writes `data/` to `/data/`, outside the version folders: its files, and each folder of tiles that
`/data/` does not have yet (by the `.sha256` of the folder, which goes last).

The workflow needs these in the repository:

| Name | Kind | What it is |
|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Variable | The Cloudflare account of the bucket |
| `R2_BUCKET` | Variable | The name of the bucket |
| `R2_API_TOKEN` | Secret | The token value of an R2 API token with Object Read & Write on the bucket only |

The repository has no token of npm. npm trusts the workflow by its file name (`release.yml`), as a trusted publisher in
the settings of the package on npmjs.com, and adds a provenance statement to each version. Renaming the file needs the
same change there.

Cloudflare does not cache `.json` by default. A Cache Rule on the zone makes it: for the hostname
`styles.map-jr.org`, **Eligible for cache**, with the edge TTL from the `Cache-Control` header of the origin.
