# map-jr-styles

Map styles for [Map Jr. GL](https://github.com/map-jr/map-jr-gl) that carry their own icons and road shields as SVG
templates, in place of a sprite sheet, and versions of the elevation styles for
[MapLibre GL JS](https://maplibre.org/maplibre-gl-js/). Each elevation style has a light and a dark branch, chosen by
the global state property `color-scheme`.

## The styles

Pass a link as the `style` of the map. Each one is the latest release of version 1.

| Style | Map Jr. GL | MapLibre GL JS 5.16+ | What it is |
|---|---|---|---|
| Elevation | [elevation.json](https://styles.map-jr.org/1/elevation.json) | [maplibre/elevation.json](https://styles.map-jr.org/1/maplibre/elevation.json) | A full-color terrain map. Dark is the same map under bright moonlight. The global state `relief` switches off the hillshade and the labels of peaks. |
| Elevation · zero | [elevation-zero.json](https://styles.map-jr.org/1/elevation-zero.json) | [maplibre/elevation-zero.json](https://styles.map-jr.org/1/maplibre/elevation-zero.json) | Elevation without the elevation tiles: no hillshade, no 3D terrain, no labels of peaks. It keeps the shaded relief of Natural Earth at low zooms. |
| Elevation · radar | [elevation-radar.json](https://styles.map-jr.org/1/elevation-radar.json) | [maplibre/elevation-radar.json](https://styles.map-jr.org/1/maplibre/elevation-radar.json) | A neutral base for an overlay (a choropleth, snowfall), with relief and peaks for context, which the global state `relief` switches off too. |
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
`@map-jr/styles/maplibre/<name>.json`. In this repository they are built to `dist/styles/` and `dist/maplibre/`.

Each style also has a `.min.json` without white space. The styles need a Map Jr. GL build that reads
`metadata["map-jr:images"]` and `params` of the `image` expression. MapLibre GL JS draws them without icons: use the
MapLibre styles for it ([below](#maplibre-gl-js)).

The three elevation styles have no `glyphs`: Map Jr. GL draws their labels with the fonts of the browser, and makes no
requests for fonts. Each `text-font` is a stack of the fonts of the system, such as
`["system-ui Semibold", "Segoe UI Semibold", "Roboto Medium", "sans-serif"]`: SF Pro on Apple systems, Segoe UI on
Windows, Roboto on Android. The first name gives the weight and the style (Regular, Semibold, Bold, Italic, Semibold
Italic). This needs Map Jr. GL 0.8.0 or later, which reads a `text-font` stack as a CSS family list, with `system-ui`
unquoted; an older one draws the labels in the `fontFamily` of the map. To give every reader the same font, pass the
font files in the `fonts` option of Map Jr. GL. MapLibre GL JS does not load a style
with text and no `glyphs`: its versions of these three styles have the glyphs of OpenFreeMap. The OpenFreeMap styles
keep the glyphs of OpenFreeMap.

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

The three elevation styles have a version for [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/) 5.16.0 or later,
with the same layers, sources and global state:

```js
new maplibregl.Map({container: 'map', style: 'https://styles.map-jr.org/1/maplibre/elevation.json'});
map.setGlobalStateProperty('color-scheme', 'dark');
```

| Path | What it is |
|---|---|
| `/1/maplibre/{elevation,elevation-zero,elevation-radar}.json` | The style, without white space. |
| `/1/maplibre/sprite.json`, `sprite.png`, `sprite@2x.json`, `sprite@2x.png` | The sprite that the three styles share: each icon and shield in the colors of the light and of the dark branch. |

Each differs from the Map Jr. GL style in three things:

- **The icons are in a sprite.** Each icon with `params` becomes one image of the sprite for each set of colors that it
  can have, named by the icon and a hash of its colors (`arrow-94b3af`). The `icon-image` of a layer chooses the name
  with a `match` on the class, and has a `case` on `color-scheme` where the two branches differ. A road shield is one
  image for each shape, number of characters and set of colors, chosen by a `step` on the length of the route number.
  The sprite has 303 images: 28 KB at 1x, 65 KB at 2x.
  The PNG files have a palette of 256 colors (`encodeIndexed` in `lib/png.mjs`), which makes them a quarter of the
  size. A sheet has about 5,000 colors, mostly the steps of the gradients and the edges of the shapes: each pixel gets
  the nearest color of the palette, a gradient has a few steps less, and the color of a plain icon or of an outline
  stays exact. `encode` writes each color as it is, in 232 KB at 2x.
- **The labels use glyphs.** The fonts of the system become the Noto Sans fonts of OpenFreeMap
  (`https://tiles.openfreemap.org/fonts/`): Regular, and Bold for Semibold and Bold, and Italic for both italics. So
  the labels look less like the platform than in Map Jr. GL.
- **No `map-jr:` metadata.** MapLibre has no server render and no SVG images, so `map-jr:ssr` and `map-jr:images` are
  removed.

MapLibre GL JS reads the global state `relief` of Elevation and of Elevation · radar from 5.16.0. With `relief` false
Elevation · radar loads no elevation tiles, and its attribution leaves out Mapterhorn. The OpenFreeMap styles have no MapLibre version: OpenFreeMap
serves them for MapLibre already (`https://tiles.openfreemap.org/styles/liberty`).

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
the package.

The MapLibre styles are at `@map-jr/styles/maplibre/<name>.json`. Their sprite stays at `https://styles.map-jr.org/1/`:
the package does not have it.

A bundler (Vite, webpack, esbuild) takes the import as it is; Node.js needs `with {type: 'json'}`. A range such as
`^1.0.0` takes each release that does not break a map, as `/1/` does. The CDNs of npm serve the package too:
`https://cdn.jsdelivr.net/npm/@map-jr/styles@1/elevation.json`. The package has only the styles without white
space (`dist/styles/*.min.json` and `dist/maplibre/*.min.json`), the changelog, and the licences of the material in
`NOTICE.md`.

## Release

A release is a pull request that changes `"version"` in `package.json` and adds the section of that version to
[CHANGELOG.md](CHANGELOG.md). Merging it releases the version: the workflow `Release` uploads the styles to
`/<major>/`, publishes `@map-jr/styles` to npm, pushes the tag `v<version>`, and makes the release on GitHub with the
section as its text and `dist/` as a zip. Nobody pushes a tag or makes a release by hand. A release replaces the styles of its major version: `1.3.0` writes
`/1/`, and `2.0.0` writes `/2/` and leaves `/1/` as it was.

1. **Check `main`.** The workflow `build` is green for the commit to release.
2. **Choose the version.**
   - A fix that adds nothing (a color, a wrong filter, the docs of the package) increases the third number: `1.2.0` →
     `1.2.1`.
   - A change that adds to a map without breaking it (a new layer, style or global state property) increases the second
     number: `1.2.1` → `1.3.0`.
   - A change that breaks a map (a layer id renamed or removed, a global state property changed, a newer Map Jr. GL
     needed) increases the first number: `1.3.0` → `2.0.0`. Its section in the changelog starts with "Breaking
     changes", which says what stopped working and what to do instead.
3. **Open the pull request of the release.** On a branch from `main`, set `"version"` in `package.json`, and add
   `## 1.3.0 (2026-11-20)` at the top of `CHANGELOG.md`, with what changed since the last release. Then:

   ```bash
   pnpm run build && pnpm run check && pnpm test && pnpm run test:package
   ```

4. **Merge it** when CI passes, and follow the workflow `Release` in the Actions tab.
5. **Check the release:**

   ```bash
   curl https://styles.map-jr.org/1/version.json
   ```

   ```bash
   npm view @map-jr/styles@1.3.0 version
   ```

   The first gives `{"version":"1.3.0","commit":"…"}`, with the commit of the merge, and the second `1.3.0`. The edge has the new styles within 5
   minutes; a browser that has the last release gets the new one within a day.

A section whose heading says `(unreleased)` is not released: the workflow does nothing for it. The workflow stops,
and uploads nothing, when the changelog has no section for the version, when `/<major>/` has the same release from
another commit or a newer release, or when npm has the version and the tag `v<version>` does not exist. A run that stopped after the upload can be run again from the Actions tab
(**Run workflow** on `main`): it does only what is left. To undo a release, release the earlier state as a newer
version. `node scripts/publish.mjs --dry-run` lists the files that a release uploads, without uploading them. Each upload, from
`main` and from a release, also writes `data/` to `/data/`, outside the version folders, so a file there is live when its
pull request merges. A new build of a file gets a new name, such as `natural-earth-5.1.2.pmtiles` with the version of its data.

It needs, in the repository:

| Name | Kind | What it is |
|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Variable | The Cloudflare account of the bucket |
| `R2_BUCKET` | Variable | The name of the bucket |
| `R2_API_TOKEN` | Secret | The token value of an R2 API token with Object Read & Write on the bucket only |

The repository has no token of npm. npm trusts the workflow `Release` by its file name (`release.yml`), as a trusted
publisher in the settings of the package on npmjs.com, and adds a provenance statement to each version. Renaming the
file needs the same change there.

The script makes the S3 keys of R2 from the token, as Cloudflare documents them: the key ID is the id of the token,
and the secret is the SHA-256 of its value.

Cloudflare does not cache `.json` by default. A Cache Rule on the zone makes it: for the hostname
`styles.map-jr.org`, **Eligible for cache**, with the edge TTL from the `Cache-Control` header of the origin. With
the short edge TTL and `stale-while-revalidate`, a release reaches the edge in minutes with no purge, and a reader
does not wait while a file is fetched again.

## Build

```bash
pnpm install
```

```bash
pnpm run build
```

`dist/` is committed, so that a style has a URL. `pnpm run check` fails when `dist/` is not what the sources give;
CI runs it, and `pnpm test`. The build writes the Map Jr. GL styles to `dist/styles/`, and the MapLibre styles and
their sprite to `dist/maplibre/`.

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

The command builds the style from the sources in memory and compares it with the saved style, layer by layer and
property by property. It finds the style by the file name, or by the layers when the name is not the name of a
style. A second argument gives the name: `pnpm run apply-edit saved.json elevation-radar`. For each difference it
tries the places that the value can come from, builds again, and keeps a change only when it removes differences and
adds none.

| Edit | Where it goes |
|---|---|
| A value of a layer that the source style has: a light color, a number, a filter, a layout property | `styles/src/<name>.json` |
| A new layer, a removed layer, the order of the layers | `styles/src/<name>.json` |
| The dark value of a `case` on `color-scheme` | `PAIRS` in `styles/<name>.mjs`, by the `dark\|light` pair of the source. When other layers share the pair and keep their value, the dark value goes into the source. |
| The light value of such a `case` | The source, and the pair in `PAIRS` moves to the new light value |

The command does not map a value that a module makes: the images and their colors (`useIcons`, `ICON_DARK`, `styles/poi.mjs`),
the road shields, the peak and name labels, the layers that a module adds (`place_capital`), and a value that a module
sets (the hillshade colors, the light airport colors). It does not map an edit that changes the length of a filter to
which a module adds a clause. It lists each of these with its layer and property and writes nothing for it, so that
you can change the module by hand. At the end it builds from the files again, lists each property that still differs
from the saved style, and exits with 1 when there is one. It does not edit the OpenFreeMap styles, which are copies
of their sources.

## How it is made

```
icons/upstream/*.svg   the SVG sources of the OpenFreeMap sprite (ofm_f384), one file for each icon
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
```

**Icons.** `lib/icons.mjs` minifies each upstream SVG with SVGO and replaces each color by a slot named for its
role: `{{color}}` (the glyph), `{{background}}` (the plate behind it) and `{{border}}` (the outline or halo). The
build writes three files to `dist/icons/`: `icons.min.json` (`{"name": "<svg…>"}`), `icons.template.json` (the same
with slots) and `icons.defaults.json` (the colors of each icon). An icon whose colors fit no rule stops the build.

The tiles have POI classes that the sprite has no icon for. `icons/extra.json` gives 14 of them a new icon, drawn
from a [Maki](https://github.com/mapbox/maki) glyph in the look of the sprite, and gives 34 more the icon of a
class that has one (`atm` is `bank`, `yoga` is `sports_centre`). In the styles of this repository an alias costs no
image: the layer draws it from the image of its target.

**POI icons.** Elevation and Elevation · zero choose the icon of a POI by its class and its subclass, the OSM value
that the tiles carry (the religion of a place of worship, the kind of shop, the sport of a pitch): `styles/poi.mjs`
lists each icon with the tags it takes. A class (`bank`) takes each POI of the class that no icon takes by its
subclass, and a class with a subclass (`shop/convenience`, `hospital/clinic`) takes those alone. So a clinic has the
icon of a doctor, a bookshop is not a library, a charging station is not a fuel pump, and the sports have one icon.
`lib/poi.mjs` writes this as one `match` on the class, with a `match` on the subclass inside the classes that have
icons by subclass. A class that no icon lists has no icon. The POI layers have no label for street furniture, generic
offices (an embassy and a government office keep theirs), post boxes, parcel lockers, games, dormitories and the
other POIs that `HIDDEN` lists; stations and stops are in their own layers.

The glyphs are from [Pinhead](https://pinhead.ink) (CC0, the npm package `@waysidemapping/pinhead`, whose version is
in `icons/pinhead/VERSION`), or the glyph of a sprite icon (`sprite:bar`). `pnpm run update-pinhead` copies the
Pinhead glyphs that `styles/poi.mjs` names into `icons/pinhead/`. The peaks have plain icons by their class: a
triangle, and a volcano of Pinhead. A mountain pass has the sign of a pass (`icons/custom/mountain_pass.svg`) and
the plain label of a minor peak, in the layer `poi_peak_pass`.

**POI badges.** A POI icon is a badge (`lib/badges.mjs`): the glyph in white, 13 pixels, on a disc of 19 pixels in the
color of its category, with a gradient from light to dark and a darker rim. Public transport (stations, stops,
ferries, aerial lifts, airports) has a rounded square in place of the disc, and a metro station a rounded square
with a white disc cut in it, its glyph in blue in the disc (`SHAPES` of `styles/poi.mjs`). The color is in the image, so a badge is
the same in the light and in the dark scheme and has no slot; two icons with the same glyph and color share one
image (`poi-<icon>`). A style has about a hundred badges, so each is written short, the paths of its glyph have one
decimal (a tenth of a pixel, which does not show), and the build writes the attributes of each SVG image with single
quotes, which are one character in JSON where a double quote is two. The categories (`CATEGORIES` of
`styles/poi.mjs`):

| Category | Color | Icons |
|---|---|---|
| `food` | `#ee7d22` | Restaurants, cafes, bars, nightclubs, pubs, bakeries, sweets |
| `shop` | `#e0a011` | Shops, supermarkets, convenience stores, clothes, hairdressers, bookshops |
| `leisure` | `#dc5195` | Museums, galleries, theatres, cinemas, attractions, zoos, castles, monuments, stadiums |
| `lodging` | `#8a68d6` | Hotels |
| `outdoors` | `#3fa552` | Parks, gardens, playgrounds, viewpoints, campsites, sports, marinas |
| `health` | `#e5493f` | Hospitals, doctors and clinics, dentists, pharmacies, vets |
| `education` | `#a8794c` | Schools, colleges, libraries |
| `worship` | `#93847a` | Places of worship (Christian, Muslim, Jewish, Hindu, other), cemeteries |
| `services` | `#70839a` | Banks, ATMs, post offices, town halls, courts, embassies, police, fire stations, laundries, toilets |
| `transport` | `#2f80ed` | Stations, stops, airports, ferries, parking, fuel, charging, bicycles, cars |

**Styles.** A style module gets the source style and changes it: `useIcons` puts the templates that the layers use
into `metadata["map-jr:images"]`, turns each `icon-image` into an `image` expression with the colors as `params`,
and removes `sprite`. `retune` gives the dark branch of the source style new values, by its `dark|light` pair.

**Road shields.** `useShields` gives the shield layer one image for each shape and number of characters (2 and
fewer, 3, 4, 5, 6 and more), such as `shield_us_interstate_3`, and sets the route number in the middle of it. A shield
does not stretch (no `icon-text-fit`), so its curves and its outline stay as they are drawn, and a number of 3
characters has a wider shield than one of 2, as on the road. The shape and the colors come from `route_1_network` of
the OpenMapTiles layer `transportation_name`. To add a network, add its name to an entry of `MANUAL` in
`shields/shields.mjs`, or add an entry. To add a shape, add it to `SHAPES` in `shields/shapes.mjs`: the sizes that it
is drawn for, a function that returns the SVG with slots for a size, and the offset of the number when it is not in
the middle (below the crown of an Interstate shield).

Each shape has the slots `{{background}}`, `{{border}}`, `{{color}}` (a second color: the crown of an Interstate
shield) and `{{shade}}`, a thin dark line around a light outline, which keeps a white outline visible on a light map.
The field has a slight gradient from light to dark.

| Shape | Networks |
|---|---|
| `us_interstate` | US Interstates |
| `us_highway` | US Highways |
| `pill` | US state routes, in the colors of the state where its sign has some, and the networks Americana draws as a pill or an ellipse |
| `hex` | German Autobahn, Italian autostrade, and the networks Americana draws as a horizontal hexagon |
| `rect` | The other networks, with the colors of their signs or of their artwork; a neutral plate for a network that is not listed |

A sign keeps its colors in both color schemes: a US Highway shield, a US state route and each other black number on
a white sign are white in the dark scheme too, as the blue Interstate shield is blue in both. Only the neutral plate
of a network that is not listed follows the scheme (`PLATE` in `styles/shared.mjs`): white with a grey outline, and
dark with a light number in the dark scheme.

The colors, the shapes and the artwork come from OSM Americana: `pnpm run update-shields` downloads its shield
definitions and its shield artwork, and writes `shields/networks.json` (700 networks with a plate, 120 variants of
networks, and the artwork of 229 networks) and `shields/artwork/` (196 files). Pass the folder `icons/` of a checkout
of Americana as the second argument to read the artwork from it: `node scripts/update-shields.mjs "" ../openstreetmap-americana/icons`.

- A network that Americana draws as a plain shape has that shape and its colors.
- A network that Americana draws from artwork (most US states, the New Jersey Turnpike, the highways of Japan) has a
  plain plate in the colors of the artwork: the most common color inside it, and the most common color along its
  edge. So the New Jersey Turnpike is white on green, the Garden State Parkway yellow on green, a California route
  white on green, and a Kansas route black on yellow. Artwork of many colors, with no color for a plate, is left out.
- A variant of a network, which has a banner over its shield in Americana (`US:US:Truck`, `US:I:Express`,
  `US:CA:Business`), has the look of its network.
- `MANUAL` in `shields/shields.mjs` wins over both, and a US state that neither lists has the pill.

**Artwork.** In the styles for Map Jr. GL, a network that Americana draws from artwork is drawn with that artwork: the
spade of a California route, the keystone of Pennsylvania, the maple leaf of the Trans-Canada Highway, the logo of the
New Jersey Turnpike. The artwork is not in the style. Each file of `shields/artwork/` is an image of the style by its
URL (`"artwork_us_ca_2": "https://styles.map-jr.org/1/shields/us_ca_2.svg"`), and the map requests it when a road in
view has its network, so a map of California loads the files of California.

- The image of such a network is `["coalesce", ["image", <artwork>], ["image", <plate>, {params}]]`: the artwork, with
  the plate of the network until the artwork has loaded and when it does not load. A network that has no plate of its
  own has a white sign there.
- Artwork has one file for each number, or a file for a number of 2, of 3 and of 4 characters. The number has the
  color that Americana gives it, and is smaller from 3 characters where one file is for each number.
- Americana sets the number in a box of the artwork, which is not always in its middle (the number of a California
  route is below the middle of the spade). A style sets the number in the middle of an image, so such a file has
  empty space on one side, which puts the box in the middle, and the pixels in its name (`us_ca_2.o0_1`). The number
  is then in the same place on the artwork and on the plate, and the style needs no place for each network.
- A logo has no number (the New Jersey Turnpike, the Garden State Parkway, 33 networks): its image is the artwork
  alone, and its `text-field` is empty.
- Americana draws some artwork in other colors (the keystone of the Pennsylvania Turnpike is the keystone of
  Pennsylvania in green). Such a file has the colors in its name, and a filter that gives each color its place.
- The Interstate and the US Highway shield are drawn here (`shields/shapes.mjs`), and have no artwork.
- Artwork that is a plain white shape with an outline, the same for each city or region of a country, is left out
  (the cities and provinces of Korea, the states of Venezuela, the cities of the Netherlands: 203 networks, 2 KB of
  a style with gzip). These networks have their plate. The states of Mexico and the departments of Peru keep their
  shield with a crossbar.
- The MapLibre styles have the plates and none of the artwork: a sprite cannot have an image from a URL.

This needs a Map Jr. GL that asks for the first image of a `coalesce` and draws the next one in the meantime
([map-jr/map-jr-gl#2827](https://github.com/map-jr/map-jr-gl/issues/2827)), which Map Jr. GL 0.12.0 and later do.
Map Jr. GL 0.11.0 and earlier do not request the artwork when a template is after it: they draw the plate of the
network, as the styles did before, and the logos.

A network below a country or a state (a name of three parts and more) is kept when its sign has colors of its own:
the turnpikes, parkways and toll roads of the United States (`US:NJ:NJTP`), the departmental roads of France
(`FR:77:D-road`), the expressways of China, the prefectural roads of Japan, the state routes of Australia. Two kinds
are left out, to keep the styles small, and have the neutral plate: the county roads of the United States (the blue
pentagon with a yellow number, about 500 networks), and each network whose sign is a white plate with a black outline
(about 650, such as `CA:ON:primary` and the roads of a Korean city).

The shield layer names a network once in an expression: its `icon-image` is one `match` on the network, with the
whole image of a look (the artwork, the shape and its colors) in each arm, and `text-color` is another. The arms of the
expressions have the same lists of networks in the same order, the longest last, so that with gzip a list costs
little after the first time. Elevation is 32 KB with gzip, of which the road shields (their layer, their shapes and
the URLs of the artwork) are 12 KB and the badges 11 KB.

**Global state.** The elevation styles of this repository read these properties of the global state of the map:

| Property | Values | Effect |
|---|---|---|
| `color-scheme` | `light` (default), `dark` | The branch of the style. Map Jr. GL sets it from `colorScheme`. |
| `elevation-unit` | `ft` (default), `m` | The unit of the elevation in peak labels. Set it with `globalState: {'elevation-unit': 'm'}`. |
| `relief` | `true` (default), `false` | Elevation and Elevation · radar: the hillshade and the labels of peaks. With `false` they are hidden, and their layers load no elevation tiles. |
| `language` | none (default), or a language code of the tiles such as `de`, `fr`, `ja` | The language of the names; without it, a name in a script other than Latin also shows its Latin form, and other names are English. |

`relief` switches layers with a `global-state` expression in `visibility`, which MapLibre GL JS reads from
5.16.0, and Map Jr. GL from 0.9.0. An
older Map Jr. GL shows the layers and loads their tiles whatever the state is.

Elevation with `relief` false has the layers of Elevation · zero, so a map changes between the two with its
configuration and no new style. Elevation also has a 3D terrain, which reads the elevation tiles while it is on: a
map switches it off with `terrain: null`, and then loads no elevation tiles.

```js
createMap('map', {style: 'https://styles.map-jr.org/1/elevation.json', globalState: {relief: false}, terrain: null});
```

**OpenFreeMap styles.** `styles/openfreemap.mjs` builds the five styles of OpenFreeMap with `inlineSprite`: the
images that a layer can ask for go into the style as plain SVG, and the layers are not changed, except for
`map-jr:ssr` in their metadata (below).

**Server render.** `ssr` in `lib/style.mjs` gives the layers of each style `metadata["map-jr:ssr"]`: changes for
the first view that the server renderer of Map Jr. GL writes (`renderToSVG`, `renderFirstView`, the `ssr` prop of
the Vue component), which a page shows inline until the map draws. MapLibre GL JS and the map in the browser ignore
them. The first view is a placeholder, like a blurred image while the full one loads: it must be small, and it only
gives the colors and the large shapes of the place. The map draws everything else over it.

| Layers | `map-jr:ssr` | Why |
|---|---|---|
| The background, rasters, hillshade | none | |
| Land cover, land use, parks | `{"simplify": 8, "minSize": 48}` | Only the large shapes. |
| Water | `{"simplify": 6, "minSize": 24}` | |
| Borders | `{"simplify": 8, "minSize": 32}` | |
| Roads: motorways, trunk and primary roads | `{"simplify": 8, "minSize": 1, "filter": …}` | A road is many short pieces: a larger `minSize` breaks it into dashes. |
| Roads: secondary and tertiary | the same, from zoom 14 | At lower zooms they are most of the bytes. |
| Roads: minor and service | the same, from zoom 15 | |
| Names of countries, states, cities and towns | `{"filter": …}` | |
| Everything else: buildings, casings, tunnels, railways, paths, rivers drawn as lines, other labels and icons, image patterns | `{"hidden": true}` | |
| A layer below the zoom where its width or opacity can be seen (0.1 pixel, 5%) | `{"minzoom": …}` | The server does not fetch or read its tiles. (Map Jr. GL 0.8.0 also wrote their paths, which draw nothing.) |

The filter of a road layer draws each class from its zoom, and the layer gets `minzoom` of the most important class
that its own filter names. The filters are written for Map Jr. GL 0.9.0, which reads `["zoom"]` in a filter as the zoom
of the render. (Map Jr. GL 0.8.0 reads the zoom of the tile, which is never above 14 on OpenMapTiles: with it, minor
roads do not show.)

Render the placeholder with `tileZoomOffset: 2` (Map Jr. GL 0.9.0 or later): the server builds it from tiles two zooms
lower, which have fewer and longer features, and fetches fewer tiles.

| Over six views and six styles, gzip | `overrides: false` | Placeholder | Placeholder, `tileZoomOffset: 2` |
|---|---|---|---|
| All 36 renders | 2194 KB, 144 tiles | 521 KB (−76%), 144 tiles | **304 KB (−86%), 60 tiles** |
| Most views | 21 to 125 KB | 5 to 21 KB | 4 to 12 KB |
| Paris at zoom 10 | 67 to 150 KB | 31 to 42 KB | 13 to 18 KB |

The views are Manhattan at zoom 12 and 15, Oakland at 13.5, Paris at 10, the Alps at 11 and Atlanta's suburbs at 15,
800 × 500, measured with Map Jr. GL at c4d5e87. A layer whose source style has `map-jr:ssr` keeps it. To render
without the changes, pass `overrides: false`; to change one layer, pass `overrides: {"<layer id>": {…}}`.

**MapLibre styles.** `maplibre` in `lib/maplibre.mjs` builds them from the built Map Jr. GL style of each style that
has a global state `color-scheme`. For each `image` expression it finds the values that the image and its colors can
depend on: the labels of each `match` in it, and the names of the images, less those that the filter of the layer
leaves out. It works out the name and the colors for each value, in light and in dark, with the expressions of
MapLibre (`@maplibre/maplibre-gl-style-spec`), and writes one `match` for each branch. The build stops when an image
reads more than two properties, another global state, or the zoom. `sheet` packs the images in rows, 256 pixels
wide, and draws them at 1x and 2x with resvg. An image keeps its `stretchX`, `stretchY` and `content` where it has them; a shield has none, because it does not
stretch. The style is
then checked with `validateStyleMin` of MapLibre.

## Preview

`pnpm run preview` draws each style in light and dark, side by side, at the views of `test/views.json` (a range of
zoom levels and kinds of place), into `test/shots/`. Set `STATE` to try a global state: `STATE='{"elevation-unit":"m"}' node test/preview.mjs elevation chamonix`. It needs Playwright with Chromium, and the `dist/` folder of a
Map Jr. GL build in `test/lib/`. Pass a style and a view to draw one: `node test/preview.mjs elevation-radar rockies`.

`test/maplibre.html` shows a MapLibre style in MapLibre GL JS, with the sprite of the checkout. Serve the repository
root (`python3 -m http.server 8123`) and open
`http://localhost:8123/test/maplibre.html?style=elevation&scheme=dark&view=11/39.74/-105`. `state.relief=false` sets
a global state, `pitch=60` tilts the map, and `v=6.19.0` picks another version of MapLibre GL JS. The bar at the top
lists the images that the sprite does not have.

## Sources and licences

The code and the shield templates of this repository have the MIT licence (`LICENSE`). The icons, the source styles
and the network table come from OpenFreeMap, OSM Liberty, OpenMapTiles, Maki, Pinhead and OSM Americana and keep their
own terms: see `NOTICE.md`. The idea of a shape and colors for each route network follows
[Trailblazer](https://github.com/osm-americana/trailblazer).
