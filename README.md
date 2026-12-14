# map-jr-styles

Map styles for [Map Jr. GL](https://github.com/map-jr/map-jr-gl) that carry their own icons and road shields as SVG
templates, in place of a sprite sheet, and versions of the elevation styles for
[MapLibre GL JS](https://maplibre.org/maplibre-gl-js/). Each elevation style has a light and a dark branch, chosen by
the global state property `color-scheme`.

![Elevation around Chamonix, in the light and in the dark scheme](https://raw.githubusercontent.com/map-jr/map-jr-styles/main/docs/elevation.webp)

## The styles

Pass a link as the `style` of the map. Each one is the latest release of version 1.

| Style | Map Jr. GL | MapLibre GL JS 5.16+ | What it is |
|---|---|---|---|
| Elevation | [elevation.json](https://styles.map-jr.org/1/elevation.json) | [maplibre/elevation.json](https://styles.map-jr.org/1/maplibre/elevation.json) | A full-color terrain map, with contour lines and the names of mountain ranges and deserts. Dark is the same map under bright moonlight. The global state `relief` switches off the hillshade, the contour lines and the labels of peaks. |
| Elevation Zero | [elevation-zero.json](https://styles.map-jr.org/1/elevation-zero.json) | [maplibre/elevation-zero.json](https://styles.map-jr.org/1/maplibre/elevation-zero.json) | Elevation without the elevation tiles: no hillshade, no contour lines, no 3D terrain, no labels of peaks. It keeps the shaded relief of Natural Earth at low zooms and the names of regions. |
| Elevation Atlas | [elevation-atlas.json](https://styles.map-jr.org/1/elevation-atlas.json) | [maplibre/elevation-atlas.json](https://styles.map-jr.org/1/maplibre/elevation-atlas.json) | The look of Elevation Zero, made only from data in the public domain, so that a map needs no credit: Natural Earth at 1:10m and its shaded relief. A map of the world and of countries to about zoom 9, with no streets, buildings or POIs. |
| Elevation Radar | [elevation-radar.json](https://styles.map-jr.org/1/elevation-radar.json) | [maplibre/elevation-radar.json](https://styles.map-jr.org/1/maplibre/elevation-radar.json) | A neutral base for an overlay (a choropleth, snowfall), with relief and peaks for context, which the global state `relief` switches off too. |
| Elevation Radar Atlas | [elevation-radar-atlas.json](https://styles.map-jr.org/1/elevation-radar-atlas.json) | [maplibre/elevation-radar-atlas.json](https://styles.map-jr.org/1/maplibre/elevation-radar-atlas.json) | Elevation Radar made only from data in the public domain, as Elevation Atlas is: the base map of Natural Earth in grey, its shaded relief and its peaks, which `relief` switches off. |
| Elevation Satellite | [elevation-satellite.json](https://styles.map-jr.org/1/elevation-satellite.json) | [maplibre/elevation-satellite.json](https://styles.map-jr.org/1/maplibre/elevation-satellite.json) | NASA's pictures of the Earth on a globe with stars: Blue Marble by day, Black Marble at night, to about zoom 8. The global state `imagery` chooses day or night, and `overlay` puts the labels, borders and roads of Elevation Radar Atlas or Elevation Atlas on top. |
| OpenFreeMap Bright | [openfreemap-bright.json](https://styles.map-jr.org/1/openfreemap-bright.json) | [OpenFreeMap's](https://tiles.openfreemap.org/styles/bright) | The styles of OpenFreeMap as they are, with the images of the sprite inside the style. For MapLibre, use the styles of OpenFreeMap itself. |
| OpenFreeMap Dark | [openfreemap-dark.json](https://styles.map-jr.org/1/openfreemap-dark.json) | [OpenFreeMap's](https://tiles.openfreemap.org/styles/dark) | 〃 |
| OpenFreeMap Fiord | [openfreemap-fiord.json](https://styles.map-jr.org/1/openfreemap-fiord.json) | [OpenFreeMap's](https://tiles.openfreemap.org/styles/fiord) | 〃 |
| OpenFreeMap Liberty | [openfreemap-liberty.json](https://styles.map-jr.org/1/openfreemap-liberty.json) | [OpenFreeMap's](https://tiles.openfreemap.org/styles/liberty) | 〃 |
| OpenFreeMap Positron | [openfreemap-positron.json](https://styles.map-jr.org/1/openfreemap-positron.json) | [OpenFreeMap's](https://tiles.openfreemap.org/styles/positron) | 〃 |

```js
createMap('map', {style: 'https://styles.map-jr.org/1/elevation.json'});                              // Map Jr. GL
new maplibregl.Map({container: 'map', style: 'https://styles.map-jr.org/1/maplibre/elevation.json'}); // MapLibre GL JS
```

The same styles are in the npm package [`@map-jr/styles`](#from-npm): `@map-jr/styles/<name>.json` and
`@map-jr/styles/maplibre/<name>.json`. In this repository they are built to `dist/styles/` and `dist/maplibre/`. Each
style also has a `.min.json` without white space.

The styles need a Map Jr. GL build that reads `metadata["map-jr:images"]` and `params` of the `image` expression.
MapLibre GL JS draws them without icons: use the MapLibre styles for it ([below](#maplibre-gl-js)).

The four elevation styles have no `glyphs`: Map Jr. GL draws their labels with the fonts of the browser and makes no
requests for fonts. Each `text-font` is a stack of system fonts such as
`["system-ui Semibold", "Segoe UI Semibold", "Roboto Medium", "sans-serif"]`, so the labels use SF Pro on Apple
systems, Segoe UI on Windows and Roboto on Android. The first name gives the weight and the style (Regular, Semibold,
Bold, Italic, Semibold Italic). This needs Map Jr. GL 0.8.0 or later; an older one draws the labels in the
`fontFamily` of the map. To give every reader the same font, pass the font files in the `fonts` option of Map Jr. GL.
MapLibre GL JS does not load a style with text and no `glyphs`, so its versions of these four styles have the glyphs
of OpenFreeMap. The OpenFreeMap styles keep the glyphs of OpenFreeMap.

## Use

The styles are at `https://styles.map-jr.org`, by major version:

```js
createMap('map', {style: 'https://styles.map-jr.org/1/elevation.json'});
```

| Path | What it gives | Cached |
|---|---|---|
| `/1/<name>.json` | The latest release of version 1, without white space. It takes each change that does not break a map. | A day in the browser, then up to a week more while it is fetched again in the background; 5 minutes at the edge |
| `/1/shields/<name>.svg` | The artwork of a road shield, which the elevation styles load when a road in view has its network | As its folder |
| `/1/version.json` | `{version, commit}` of the folder | As its folder |

A new major version (`/2/`) breaks a map: a layer id is renamed or removed, a global state property changes, or the
styles need a newer Map Jr. GL. Every other release is a new minor version (`1.1`), and `/1/` moves to it. To keep
one release as it is, host the zip of its GitHub release.

### MapLibre GL JS

The four elevation styles have a version for [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/) 5.16.0 or later,
with the same layers, sources and global state:

```js
new maplibregl.Map({container: 'map', style: 'https://styles.map-jr.org/1/maplibre/elevation.json'});
map.setGlobalStateProperty('color-scheme', 'dark');
```

| Path | What it is |
|---|---|
| `/1/maplibre/{elevation,elevation-zero,elevation-atlas,elevation-radar}.json` | The style, without white space. |
| `/1/maplibre/sprite.json`, `sprite.png`, `sprite@2x.json`, `sprite@2x.png` | The sprite that the four styles share: each icon and shield in the colors of the light and of the dark branch. |

Each differs from the Map Jr. GL style in these things:

- **The icons are in a sprite.** Each icon with `params` becomes one image of the sprite for each set of colors that it
  can have, named by the icon and a hash of its colors (`arrow-94b3af`). The `icon-image` of a layer chooses the name
  with a `match` on the class, and has a `case` on `color-scheme` where the two branches differ. A road shield is one
  image for each shape, number of characters and set of colors. The sprite has 393 images. The PNG files use a
  256-color palette, so a gradient has a few steps less than in Map Jr. GL.
- **The labels use glyphs.** The fonts of the system become the Noto Sans fonts of OpenFreeMap
  (`https://tiles.openfreemap.org/fonts/`), so the labels look less like the platform than in Map Jr. GL.
- **No `map-jr:` metadata.** MapLibre has no server render and no SVG images, so `map-jr:first-view` and `map-jr:images` are
  removed.
- **No contour lines.** MapLibre GL JS makes contour lines only with a plugin, so Elevation and Elevation Zero leave
  out the layers `contour_*`, their source, and the global state `contours`.

The tiles of Natural Earth (the names of regions, and the base map of the atlas styles) are plain `{z}/{x}/{y}.pbf`
URLs, so MapLibre GL JS reads them with no plugin.

MapLibre GL JS reads the global state `relief` of Elevation, Elevation Radar and Elevation Radar Atlas from 5.16.0.
With `relief` false Elevation Radar loads no elevation tiles, and its attribution leaves out Mapterhorn. The OpenFreeMap styles have no
MapLibre version: OpenFreeMap serves them for MapLibre already (`https://tiles.openfreemap.org/styles/liberty`).

### From npm

The package [`@map-jr/styles`](https://www.npmjs.com/package/@map-jr/styles) has the same styles, by the same names:

```bash
pnpm add @map-jr/styles
```

```js
import style from '@map-jr/styles/elevation.json' with {type: 'json'};

createMap('map', {style});
```

The elevation styles load the artwork of the road shields from `https://styles.map-jr.org/1/shields/`, also from
the package. The MapLibre styles are at `@map-jr/styles/maplibre/<name>.json`. Their sprite stays at
`https://styles.map-jr.org/1/`: the package does not have it.

A bundler (Vite, webpack, esbuild) takes the import as it is; Node.js needs `with {type: 'json'}`. A range such as
`^1.0.0` takes each release that does not break a map, as `/1/` does. The CDNs of npm serve the package too:
`https://cdn.jsdelivr.net/npm/@map-jr/styles@1/elevation.json`. The package has only the styles without white
space, the changelog, and the licenses of the material in `NOTICE.md`.

## Release

A release is a pull request that changes `"version"` in `package.json` and adds the section of that version to
[CHANGELOG.md](CHANGELOG.md). Merging it runs the workflow `Release`: it uploads the styles to `/<major>/`, publishes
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

## Build

```bash
pnpm install
pnpm run build
```

`dist/` is committed, so that a style has a URL. `pnpm run check` fails when `dist/` is not what the sources give; CI
runs it, and `pnpm test`.

## Editing a style with Maputnik

An edit in Maputnik reaches the repository as a change to the sources, because the build writes `dist/` from them
and overwrites an edit made there.

1. Open the built style in the Maputnik of Map Jr. GL:
   `https://map-jr.github.io/maputnik/?style=https://styles.map-jr.org/@main/elevation.json`.
2. Edit it, and save it with **Save** (a file such as `elevation.json`).
3. Apply it to the sources, and build:

   ```bash
   pnpm run apply-edit ~/Downloads/elevation.json
   pnpm run build
   ```

The command compares the saved style with the style that the sources build, layer by layer and property by property,
and writes each difference to the place that the value comes from. It finds the style by the file name; a second
argument gives the name: `pnpm run apply-edit saved.json elevation-radar`.

| Edit | Where it goes |
|---|---|
| A value of a layer that the source style has: a light color, a number, a filter, a layout property | `styles/src/<name>.json` |
| A new layer, a removed layer, the order of the layers | `styles/src/<name>.json` |
| The dark value of a `case` on `color-scheme` | `PAIRS` in `styles/<name>.mjs`, by the `dark\|light` pair of the source. When other layers share the pair and keep their value, the dark value goes into the source. |
| The light value of such a `case` | The source, and the pair in `PAIRS` moves to the new light value |

The command does not map a value that a module makes (the images and their colors, the road shields, the peak and name
labels, the layers that a module adds, the hillshade colors). It lists each of these with its layer and property and
writes nothing for it, so that you can change the module by hand. At the end it builds again, lists each property that
still differs from the saved style, and exits with 1 when there is one. It does not edit the OpenFreeMap styles, which
are copies of their sources.

## How it is made

```
icons/upstream/*.svg   the SVG sources of the OpenFreeMap sprite, one file for each icon
icons/extra.json       POI classes the sprite has no icon for: new icons from Maki glyphs, and aliases
icons/extra/*.svg      the new icons (pnpm run update-icons)
icons/custom/*.svg     icons drawn for this repository
icons/pinhead/*.svg    the Pinhead glyphs of the POI icons (pnpm run update-pinhead)
shields/shapes.mjs     the shapes of the road shields, as SVG templates for each number of characters
shields/shields.mjs    the networks whose look is set by hand
shields/networks.json  the look and the artwork of each road network, from OSM Americana (pnpm run update-shields)
shields/artwork/*.svg  the shield artwork of OSM Americana, which a style loads from a URL
styles/src/*.json      the source styles, which use the sprite
styles/*.mjs           one module for each style (or family): its dark palette and its fixes
styles/shared.mjs      the dark icon colors and the neutral shield plate
styles/poi.mjs         the POI icons of the elevation styles: which icon each class and subclass gets, and which POIs have no label
lib/                   the build steps
lib/badges.mjs         a POI icon as a badge
lib/poi.mjs            the icon of a POI by its class and subclass, and the icons of the peaks
lib/png.mjs            reads and writes the PNG of a sprite
lib/maplibre.mjs       the MapLibre styles and their sprite
lib/terrain.mjs        the contour lines and the names of regions of the elevation styles
data/                  files that a release uploads to /data/; scripts/data.mjs copies those of other releases and
                       unpacks their tiles (pnpm run data)
demo/index.html        the demo: two styles side by side or under a swipe, with each global state
test/catalog.json      the places to look at a style by, with tags for their kind of place
test/compare.mjs       a style before and after a change at those places, as a report
scripts/audit.mjs      a report on the contrast of labels, the colors of the dark branch and the layers of each zoom
docs/cartography.md    the audit of Elevation, its design rules, and what is left to do
```

**Icons.** `lib/icons.mjs` minifies each upstream SVG with SVGO and replaces each color by a slot named for its role:
`{{color}}` (the glyph), `{{background}}` (the plate behind it) and `{{border}}` (the outline or halo). It writes
`icons.min.json`, `icons.template.json` (the same with slots) and `icons.defaults.json` (the colors of each icon) to
`dist/icons/`. An icon whose colors fit no rule stops the build. `icons/extra.json` gives the POI classes that the
sprite has no icon for a new icon, drawn from a [Maki](https://github.com/mapbox/maki) glyph, or the icon of a class
that has one (`atm` is `bank`); an alias costs no image.

**Styles.** A style module gets the source style and changes it: `useIcons` puts the templates that the layers use
into `metadata["map-jr:images"]`, turns each `icon-image` into an `image` expression with the colors as `params`, and
removes `sprite`. `retune` gives the dark branch new values, by its `dark|light` pair. `styles/openfreemap.mjs` builds
the five OpenFreeMap styles with `inlineSprite`, which puts the images into the style as plain SVG and leaves the
layers as they are.

**POI icons and badges.** Elevation and Elevation Zero choose the icon of a POI by its class and its subclass, the
OSM value that the tiles carry. `styles/poi.mjs` lists each icon with the tags it takes, the categories and their
colors (`CATEGORIES`), the shapes (`SHAPES`), and the POIs that have no label (`HIDDEN`). `lib/poi.mjs` writes this as
a `match` on the class, with a `match` on the subclass inside the classes that have icons by subclass. `lib/badges.mjs`
draws each icon as a badge: the white glyph on a disc in the color of its category, or a rounded square for public
transport. The color is in the image, so a badge is the same in both color schemes. The glyphs are from
[Pinhead](https://pinhead.ink) (CC0, the npm package `@waysidemapping/pinhead`, whose version is in
`icons/pinhead/VERSION`) or from a sprite icon (`sprite:bar`). A mountain pass has its own sign
(`icons/custom/mountain_pass.svg`) in the layer `poi_peak_pass`.

**Road shields.** `useShields` gives the shield layer one image for each shape and number of characters (2 and fewer, 3,
4, 5, 6 and more), such as `shield_us_interstate_3`, and sets the route number in the middle of it. A shield does not
stretch (no `icon-text-fit`), so its curves and its outline stay as they are drawn. The shape and the colors come from
`route_1_network` of the OpenMapTiles layer `transportation_name`. To add a network, add its name to an entry of
`MANUAL` in `shields/shields.mjs`, or add an entry. To add a shape, add it to `SHAPES` in `shields/shapes.mjs`: the
sizes that it is drawn for, a function that returns the SVG with slots for a size, and the offset of the number when it
is not in the middle. Each shape has the slots `{{background}}`, `{{border}}`, `{{color}}` (a second color) and
`{{shade}}` (a thin dark line around a light outline).

| Shape | Networks |
|---|---|
| `us_interstate` | US Interstates |
| `us_highway` | US Highways |
| `pill` | US state routes, in the colors of the state where its sign has some, and the networks Americana draws as a pill or an ellipse |
| `diamond` | Michigan and North Carolina, the networks Americana draws as a diamond |
| `hex` | German Autobahn, and the networks Americana draws as a horizontal hexagon |
| `hex_upright`, `octagon`, `pentagon`, `trapezoid`, `escutcheon`, `fishhead` | The networks Americana draws so: the motorways of Greece, Croatia, Serbia, Turkey and Malaysia; Italy and Albania; Argentina, Uruguay and the Philippines; the regional roads of Ontario; Virginia, Puerto Rico, Nova Scotia and Hong Kong; the state routes of Australia and the state highways of New Zealand |
| `rect` | The other networks, with the colors of their signs or of their artwork; a neutral plate for a network that is not listed |

A sign keeps its colors in both color schemes. Only the neutral plate follows the scheme (`PLATE` in
`styles/shared.mjs`).

`pnpm run update-shields` downloads the shield definitions and the artwork of OSM Americana and writes
`shields/networks.json` and `shields/artwork/`. A network that Americana draws as a plain shape has that shape and its
colors; one that it draws from artwork has a plain plate in the colors of the artwork. `MANUAL` wins over both, and a
US state that neither lists has the pill.

**Artwork.** In the styles for Map Jr. GL, a network that Americana draws from artwork is drawn with that artwork. Each
file of `shields/artwork/` is an image of the style by its URL
(`"artwork_us_ca_2": "https://styles.map-jr.org/1/shields/us_ca_2.svg"`), and the map requests it when a road in view
has its network. The image is `["coalesce", ["image", <artwork>], ["image", <plate>, {params}]]`: the plate shows
until the artwork has loaded and when it does not load. The Interstate and the US Highway shield are drawn in
`shields/shapes.mjs` and have no artwork. The number on artwork is as large as fits in the room that
Americana gives it in each file (its `padding`, and an ellipse where its `textLayout` has one), which
`shields/networks.json` has as `box` and `fit`, and at most as large as on a plate. A route number that Americana
draws in another way than its network (`overrideByRef`: the QEW of `CA:ON:primary`) is a network of its own in
`shields/networks.json`, `<network>|<ref>`, and the shield layer matches on that name where a road has such a
number. A network with a logo for a route with no number (`noref`: the Natchez Trace Parkway) has `<network>|`, and
the layer lets a road with no number through for those networks. Where Americana sets the number
across the lines of the artwork with a halo (DC and Oklahoma), the file has a cutout in the color of the halo behind
the number. The MapLibre styles have the plates and none of the artwork, because a
sprite cannot have an image from a URL.

This needs a Map Jr. GL that asks for the first image of a `coalesce` and draws the next one in the meantime
([map-jr/map-jr-gl#2827](https://github.com/map-jr/map-jr-gl/issues/2827)), which Map Jr. GL 0.12.0 and later do.
Map Jr. GL 0.11.0 and earlier do not request the artwork when a template is after it: they draw the plate of the
network, as the styles did before, and the logos.

**Relief.** Elevation has layers that read the ground and the sea floor besides the hillshade, made in
`lib/terrain.mjs`. The contour lines come from two sources of the type `contour` of Map Jr. GL, one in feet and one in
metres, made in the browser from the elevation tiles; `elevation-unit` shows the layers of one, so the other loads
nothing. Their intervals by zoom are `CONTOURS` (200 ft at zoom 11, 100 ft at 13, 50 ft at 14, 20 ft at 16, and about
the same in metres), and the major lines (every fifth) have labels, below every other label.

The names of mountain ranges, deserts, plateaus, plains and basins (`region_label`) come from Natural Earth, in
`ne-regions.pmtiles` of a release of [natural-earth-tiles](https://github.com/map-jr/natural-earth-tiles), which builds
and documents it. `scripts/data.mjs` copies the file to `data/ne-regions-<version>.pmtiles`, checks it by the SHA-256
in its `DATA`, and unpacks it into a folder of tiles, `data/ne-regions-<version>/{z}/{x}/{y}.pbf`, each compressed with
gzip. A release (and each push to `main`) uploads `data/` to `https://styles.map-jr.org/data/`, and a folder of tiles
once, with `Content-Encoding: gzip`. The style reads the tiles of the folder with a plain `tiles` URL, so Map Jr. GL
and MapLibre GL JS need no protocol of PMTiles, and the edge caches each tile. The folder has only the tiles that the
archive has (390 of the 1,365 of zooms 0 to 5); where it has none there is no feature, and the server answers 404. The
source is `sparse: true`, so Map Jr. GL and MapLibre GL JS from 6.18 draw the nearest ancestor there; an older
MapLibre GL JS ignores `sparse` and draws an empty tile, which is the same map. The files are not in the repository: run `pnpm run data`
once after a clone, for the preview, the demo and `test/compare.mjs`. A region is named from a zoom before the one of
Natural Earth (`min_label`) to zoom 9, in small, light, spaced italic capitals, as an atlas names them. Elevation Zero
has them too. The source has no attribution: Natural Earth is in the public domain.

A new release of the regions is a new name: add it to `DATA` with the SHA-256 of the `SHA256SUMS` of its release, and
change `REGIONS` in `lib/terrain.mjs` in the same change.

**Elevation Atlas.** A map that needs no credit: everything it draws is in the public domain. Elevation Zero has
the tiles of OpenFreeMap, which are OpenStreetMap (ODbL) in the schema of OpenMapTiles, and both ask for a credit on
the map; its source style comes from OSM Liberty, whose design asks for one too. Elevation Atlas has neither:

- **The base map** is `ne-basemap.pmtiles` of [natural-earth-tiles](https://github.com/map-jr/natural-earth-tiles):
  the sea and the lakes, rivers, glaciers, built-up areas, borders, roads, railways, airports and the names of places
  and waters, from Natural Earth at 1:10m, as vector tiles of zooms 0 to 7. `scripts/data.mjs` copies it to
  `data/ne-basemap-<version>.pmtiles` and unpacks it as it does the regions (`BASEMAP` in
  `styles/elevation-atlas.mjs`).
- **The relief** is the shaded relief of Natural Earth, from OpenFreeMap (`natural_earth_shaded_relief`, as in
  Elevation Zero), stronger and to every zoom, since there is no land cover over it.
- **The names of regions** are those of Elevation (`region_label`).
- **The source style** (`styles/src/elevation-atlas.json`) is written for this repository on the layers of the base
  map, with the colors, the fonts and the label rules of Elevation, and has its dark colors in it (`PAIRS` is empty).
  The dots of places are the Maki icons of the sprite (CC0), the airport the badge of Elevation (Pinhead, CC0), and the
  road shields those of the other styles (an Interstate, a US Highway, a European route by its `network`; the plate
  for the others).

No source has an attribution, so a map shows no credit. Natural Earth is in the public domain and asks for
none; a credit to it is welcome. Natural Earth at 1:10m has no more detail than about zoom 8: from there the map is
drawn larger, with no streets, and the towns of Natural Earth only. It is an atlas, not a street map.

**Elevation Radar Atlas.** Elevation Radar on the same data: the layers of Elevation Atlas in the greys of Radar, with
no names of waters or regions and no road shields. The shaded relief of Natural Earth is in grey and brighter, so that
flat land is near the color of the land and the mountains show, as the hillshade of Radar does. The peaks and passes
of the base map (`peak`) have the labels of the peaks of Radar: the highest (ranks 1 to 3) in brown, with their
height in the unit of `elevation-unit`. `relief` switches off the relief and the peaks. Its module is
`styles/elevation-radar-atlas.mjs`; its source (`styles/src/elevation-radar-atlas.json`) has its dark colors, so
`PAIRS` is empty.

**Elevation Satellite.** NASA's pictures of the whole Earth, on the globe with the sky and stars of Map Jr. GL. By day
it is Blue Marble Next Generation (July 2004, with the relief of the land and the floor of the sea), at 500 m a pixel to
zoom 6. At night it is Black Marble 2016, the lights of cities, to zoom 7. Both are `blue-marble.pmtiles` and
`black-marble.pmtiles` of map-jr/natural-earth-tiles v1.5.0, served as WebP tiles of
`https://styles.map-jr.org/data/blue-marble-1.5.0/{z}/{x}/{y}.webp` and `black-marble-1.4.0` (the same file in
v1.5.0). In Blue Marble the rows past 84 degrees blend into one color, so the globe shows no spokes at the poles. A picture has no more
detail past its last zoom, so from zoom 8 to 10 it fades to a tint over the background, and the overlay carries the
map from there. NASA asks for a credit, so each source has the attribution "NASA", with a link to the page of its
picture; the map shows the one that it draws.

The overlays are the two atlas styles as they are built, without the layers that would cover the pictures (the
background, the shaded relief, and the fills of land, water and land cover). Over a picture the labels are those of
the dark branch, light with dark halos, in either color scheme. `relief` and `elevation-unit` work on the peaks of the
overlay. The MapLibre style has no stars: `space-color` and `star-intensity` are properties of Map Jr. GL. Its module
is `styles/elevation-satellite.mjs`.

**Global state.** The elevation styles of this repository read these properties of the global state of the map:

| Property | Values | Effect |
|---|---|---|
| `color-scheme` | `light` (default), `dark` | The branch of the style. Map Jr. GL sets it from `colorScheme`. |
| `elevation-unit` | `ft` (default), `m` | The unit of the elevation in peak labels and of the contour lines. Set it with `globalState: {'elevation-unit': 'm'}`. |
| `relief` | `true` (default), `false` | Elevation and Elevation Radar: the hillshade, the contour lines and the labels of peaks. With `false` they are hidden, and their layers load no elevation tiles. |
| `contours` | `true` (default), `false` | Elevation: the contour lines, from zoom 11. Their interval and their labels are in the unit of `elevation-unit`. |
| `imagery` | `day` (default), `night`, `auto` | Elevation Satellite: the picture of the day or of the night. `auto` shows the day in the light branch and the night in the dark one. The hidden picture loads no tiles. |
| `overlay` | `radar` (default), `atlas`, `none` | Elevation Satellite: the layers of Elevation Radar Atlas or of Elevation Atlas over the picture, or none. |
| `language` | none (default), or a language code of the tiles such as `de`, `fr`, `ja` | The language of the names; without it, a name in a script other than Latin also shows its Latin form, and other names are English. |

`relief` switches layers with a `global-state` expression in `visibility`, which MapLibre GL JS reads from 5.16.0, and
Map Jr. GL from 0.9.0. An older Map Jr. GL shows the layers and loads their tiles whatever the state is.

Elevation with `relief` false has the layers of Elevation Zero, so a map changes between the two with its
configuration and no new style. Elevation also has a 3D terrain, which reads the elevation tiles while it is on: a map
switches it off with `terrain: null`, and then loads no elevation tiles.

```js
createMap('map', {style: 'https://styles.map-jr.org/1/elevation.json', globalState: {relief: false}, terrain: null});
```

**Server render.** `ssr` in `lib/style.mjs` gives the layers of each style `metadata["map-jr:first-view"]`: changes for the
first view that the server renderer of Map Jr. GL writes (`renderFirstView`, `renderElement`, the `ssr` prop of the Vue
component), which a page shows inline until the map draws. Map Jr. GL 0.15.0 or later reads this key; earlier versions
read `map-jr:ssr`. `renderToSVG`, `renderToImage` and `<MapJrImage>` draw the whole style unless they get `firstView`
(`first-view` on `<MapJrImage>`). MapLibre GL JS and the map in the browser ignore the key. The
first view is a small placeholder with the colors and the large shapes of the place: land cover, water and borders are
simplified (`simplify`, `minSize`), roads and names are filtered by zoom, and everything else is `hidden`. A layer
whose source style has `map-jr:first-view` keeps it. The filters of the roads need Map Jr. GL 0.9.0 or later, which reads
`["zoom"]` in a filter as the zoom of the render. Render the placeholder with `tileZoomOffset: 2` (Map Jr. GL 0.9.0 or
later) to build it from tiles two zooms lower, which has fewer tiles and smaller output. To render a first view without the changes,
pass `firstView: false`; to change one layer, pass `overrides: {"<layer id>": {…}}`. The root of each style has
`"map-jr:first-view": {"precision": 2}` (Map Jr. GL 0.13.0 or later), so the points of fills and lines are on a grid of 2
pixels, as on the home page of Map Jr. GL; a page that passes `precision` to the render replaces it.

**MapLibre styles.** `maplibre` in `lib/maplibre.mjs` builds them from the built Map Jr. GL style of each style that
has a global state `color-scheme`. It evaluates each `image` expression with the expressions of MapLibre for each
value of its inputs, in light and in dark, and writes one `match` for each branch. The build stops when an image reads
more than two properties, another global state, or the zoom. `sheet` packs the images in rows and draws them at 1x and
2x with resvg, and the result is checked with `validateStyleMin` of MapLibre.

## Preview

`pnpm run preview` draws each style in light and dark, side by side, at the views of `test/views.json`, into
`test/shots/`. It needs Playwright with Chromium and the `dist/` folder of a Map Jr. GL build in `test/lib/`. Pass a
style and a view to draw one: `node test/preview.mjs elevation-radar rockies`. Set `STATE` to try a global state:
`STATE='{"elevation-unit":"m"}' node test/preview.mjs elevation chamonix`.

`test/maplibre.html` shows a MapLibre style with the sprite and the tiles of `data/` of the checkout. Serve the
repository root with `node test/serve.mjs` (which sends a tile of `data/` with `Content-Encoding: gzip`) and open
`http://localhost:8123/test/maplibre.html?style=elevation&scheme=dark&view=11/39.74/-105`. `state.relief=false` sets a
global state, `pitch=60` tilts the map, and `v=6.19.0` picks another version of MapLibre GL JS. Run `pnpm run data`
first.

## Demo

`demo/index.html` shows two styles at once, side by side or under a swipe, and follows each global state of the
elevation styles (scheme, relief, contour lines, unit, language), 3D terrain and the globe. It jumps to the places of
`test/catalog.json` (← and → for the one before and after), and a click shows the height of the ground and the layers
of the features under it. The link keeps what it shows, so a view can be sent as it is.

```bash
pnpm run demo
```

opens it at `http://localhost:8123/demo/`, with the styles of `dist/` as A and the release as B. A branch that is
pushed can be shown without a checkout: `https://raw.githack.com/map-jr/map-jr-styles/<branch>/demo/index.html`. A
and B take a name of `dist/styles/` (`elevation`), `release:<name>`, `main:<name>`, `branch:<branch>:<name>` or a URL,
so `?a=branch:my-change:elevation&b=main:elevation` compares a branch with `main`. The page loads Map Jr. GL from npm
(`gl=0.12.0`, or `gl=local` for `test/lib/`), and reads `data/` from the checkout until a release uploads it.

## Compare and audit

A change to a style is judged at many places, in both schemes. `test/catalog.json` has about 60 places with the zooms
to see them at and tags for their kind (glacier, desert, ocean, city, 3D ...), and a note of what to look at.

```bash
pnpm run compare
```

draws the built style of the last commit (`git:HEAD`) and that of `dist/` at each place, in light and dark, and writes
`test/shots/compare/index.html`: each view before and after, with a slider between them, the pixels that changed, and
the share of them, with the most changed first. Pass places, `id@zoom` or tags to draw some
(`pnpm run compare glacier chamonix@14`), `--before` a git ref (`git:main`), a file or a URL, and `--state` a global
state. `pnpm run shoot` draws only the style, as a contact sheet. They need what the preview needs.

`pnpm run audit` (or `node scripts/audit.mjs elevation-radar`) lists the labels whose text has a contrast below 3:1
with its halo or the land, the colors that are the same in light and dark (often a dark branch that was forgotten),
the layers that draw at each zoom, and the colors of the POI badges with the contrast of their glyph. [docs/cartography.md](docs/cartography.md) has the audit of Elevation, the
rules of its design, and what is left to do.

## Sources and licences

The code and the shield templates of this repository have the MIT license (`LICENSE`). The icons, the source styles
and the network table come from OpenFreeMap, OSM Liberty, OpenMapTiles, Maki, Pinhead and OSM Americana and keep their
own terms: see `NOTICE.md`. The idea of a shape and colors for each route network follows
[Trailblazer](https://github.com/osm-americana/trailblazer).
