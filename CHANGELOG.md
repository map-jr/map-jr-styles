# Changelog

Each version has one entry. The styles are served at `https://styles.map-jr.org/<major>/`, so a version that breaks a
map increases the first number, and its entry starts with a section "Breaking changes". A version that adds to a
map increases the second number, and a fix increases the third. See [Release](README.md#release).

## 1.9.1 (unreleased)

- Elevation and Elevation Zero stop drawing the shaded relief of Natural Earth (`natural_earth`) at zoom 8. Its images
  end at zoom 6, and the styles drew them larger over the whole map at every zoom above, at an opacity of 0.1. That is a
  faint tint with no detail, and it took about a fifth of the time of a frame in a test without a GPU. The layer now
  fades out from zoom 6 to 8. Below zoom 6 nothing changes. The atlas styles keep it, because it is their only relief.

## 1.9.0 (2026-12-14)

- The changes of each style for the first view that the server renderer of Map Jr. GL writes are in
  `metadata["map-jr:first-view"]`, in place of `metadata["map-jr:ssr"]`, at the root of the style and in each layer.
  Map Jr. GL 0.15.0 renamed the key, because its server also renders full images (`renderToSVG`, `renderToImage`,
  `<MapJrImage>`), which now draw the whole style. Map Jr. GL 0.14 and earlier read only the old key, so their first
  view of these styles draws the whole style, which is heavier but correct. The styles stay in `/1/`, because no map
  breaks (map-jr/map-jr-gl#4577).

## 1.8.1 (2026-12-11)

- Elevation Satellite shows no spokes at the poles of the globe. A globe draws the cap past 85.05 degrees by
  stretching each pixel of the outermost row of tiles to the pole, and the shaded floor of the Arctic Ocean made a
  wheel of spokes there, in MapLibre GL JS as in Map Jr. GL. The day picture is now `blue-marble.pmtiles` of
  map-jr/natural-earth-tiles v1.5.0, whose rows past 84 degrees blend into one color (no land is that far north), as
  tiles of `https://styles.map-jr.org/data/blue-marble-1.5.0/`.

## 1.8.0 (2026-12-11)

- A new style, Elevation Satellite (`elevation-satellite.json`, and `maplibre/elevation-satellite.json`): NASA's
  pictures of the Earth on a globe with stars. By day it is Blue Marble Next Generation of July, to zoom 6; at night
  Black Marble 2016, to zoom 7. They are `blue-marble.pmtiles` and `black-marble.pmtiles` of
  map-jr/natural-earth-tiles v1.4.0, as WebP tiles of `https://styles.map-jr.org/data/blue-marble-1.4.0/` and
  `black-marble-1.4.0/`. The global state `imagery` (`day`, the default, `night` or `auto`, which follows the color
  scheme) chooses the picture, and `overlay` (`radar`, the default, `atlas` or `none`) puts the labels, borders and
  roads of Elevation Radar Atlas or Elevation Atlas on top, in the colors of their dark branch. The pictures fade from
  zoom 8 to 10, where they have no more detail. Each source has the attribution "NASA", with a link.
- Each style has `"map-jr:ssr": {"precision": 2}` at its root, so the first view that the server renderer of Map Jr.
  GL 0.13.0 or later writes has the points of its fills and lines on a grid of 2 pixels, as the home page of Map Jr. GL
  does. The SVG is smaller. A page that passes `precision` to the render replaces it.
- `scripts/data.mjs` unpacks an archive of WebP tiles into `.webp` files as they are, and `scripts/publish.mjs` uploads
  them as `image/webp` without gzip.

## 1.7.0 (2026-12-03)

- Elevation Atlas and Elevation Radar Atlas draw the United States in detail from zoom 7, from `us-detail.pmtiles` of
  map-jr/natural-earth-tiles v1.3.0, as tiles of `https://styles.map-jr.org/data/us-detail-1.3.0/{z}/{x}/{y}.pbf`:
  the sea, bays, lakes and wider rivers of TIGER/Line, the borders of states and counties and the urban areas of the
  Census Bureau at 1:500,000, and the primary and secondary roads of TIGER/Line, with the shields of their routes
  (state routes too). Around Philadelphia a border has a point every 350 m, where Natural Earth has one every 3.7 km,
  and a road one every 33 to 55 m, where it has one every 3.5 km; the Delaware has its shores, where Natural Earth has
  a wedge of sea 2 km wide. All of it is in the public domain, so a map still needs no credit. Each layer of the base
  map that draws these features has a copy on the new source `us_detail` (`useDetail` in styles/elevation-atlas.mjs),
  and leaves out the features of the United States, and the water and small islands within about 20 km of it, from
  zoom 7.
- Elevation Atlas draws the borders and the names of the counties of the United States, and Elevation Radar Atlas their
  borders: a faint line from zoom 7 to 8, and small names from zoom 8 or 9 (see docs/cartography.md).
- The base map is that of natural-earth-tiles v1.3.0 (`https://styles.map-jr.org/data/ne-basemap-1.3.0/`). Every
  border of states is in it (a third of those of the United States were missing), lakes and glaciers come in by their
  size, and zoom 7 has the shapes of Natural Earth as they are. The borders of countries are those of the LSIB of the
  Department of State, at about 1:250,000; where the LSIB has no line (around Western Sahara, Crimea, Abkhazia,
  Northern Cyprus) Natural Earth's are kept, dashed as disputed.

## 1.6.0 (2026-12-03)

- A new style, Elevation Atlas (`elevation-atlas.json`, and `maplibre/elevation-atlas.json`): the look of
  Elevation Zero, made only from data in the public domain, so that a map needs no credit. Its base map is Natural
  Earth at 1:10m, `ne-basemap.pmtiles` of map-jr/natural-earth-tiles, as tiles of
  `https://styles.map-jr.org/data/ne-basemap-1.2.0/{z}/{x}/{y}.pbf`; its relief the shaded relief of Natural Earth from
  OpenFreeMap; its names of regions those of Elevation. It is a map of the world and of countries to about zoom 9,
  with no streets, buildings or POIs. The source style is written for this repository, not made from OSM Liberty, and
  no source has an attribution.
- A new style, Elevation Radar Atlas (`elevation-radar-atlas.json`, and `maplibre/elevation-radar-atlas.json`):
  Elevation Radar on the same data as Elevation Atlas. The greys of Radar, the shaded relief of Natural Earth in grey,
  and the peaks and passes of Natural Earth with their height in the unit of `elevation-unit`; `relief` switches off
  the relief and the peaks.
- The tiles of Natural Earth are served as files, not as PMTiles archives: `scripts/data.mjs` unpacks each archive into
  `data/<name>/{z}/{x}/{y}.pbf` (gzip, only the tiles that the archive has), and a release uploads a folder once, with
  `Content-Encoding: gzip`. A style reads them with a plain `tiles` URL, so neither Map Jr. GL nor MapLibre GL JS needs
  the protocol of PMTiles, and the edge caches each tile. The sources are `sparse: true`: where a folder has no tile
  (404), Map Jr. GL and MapLibre GL JS from 6.18 draw the nearest ancestor, and an older MapLibre GL JS an empty
  tile. The names of regions of Elevation and Elevation Zero now come
  from `https://styles.map-jr.org/data/ne-regions-1.2.0/{z}/{x}/{y}.pbf`, the regions of the release v1.2.0 of
  map-jr/natural-earth-tiles, whose archive names no credit, and their source has no `attribution` (it was empty, to
  replace the credit in the metadata of the archive of v1.1.0). The base maps of the atlas styles come from the same
  release.
- The MapLibre versions of Elevation and Elevation Zero have the names of regions (`region_label`), which they left
  out when they were a PMTiles archive. They still leave out the contour lines.
- The names of the styles have no "·" in the README: Elevation Zero, Elevation Radar, Elevation Atlas.
- `useShields` of `lib/style.mjs` takes the property of the network (`network`), for tiles other than OpenMapTiles.

## 1.5.0 (2026-12-03)

Elevation and Elevation · zero, after an audit at about 60 places of each kind and zoom
([docs/cartography.md](docs/cartography.md)):

- Contour lines, from zoom 11: every 200 ft, then 100, 50 and 20 ft closer in, with a label on every fifth line, in the
  unit of `elevation-unit` (every 50, 25, 20 and 10 m). Map Jr. GL makes them in the browser from the elevation tiles
  (`contour_ft`, `contour_m` and their labels). The new global state `contours` (true by default) switches them off, and
  `relief` switches them off with the hillshade. Not in Elevation · zero, nor in the MapLibre styles.
- The names of mountain ranges, deserts, plateaus, plains and basins, as an atlas has them (`region_label`): the Andes,
  the Amazon Basin, the Atacama Desert, the Alps, in small, light, spaced italic capitals in a soft brown with a soft
  halo, from zoom 2 to 9, below every other label. They are the regions of Natural Earth, 482 names in 25 languages,
  which follow the global state `language`. They come from `https://styles.map-jr.org/data/ne-regions-1.1.0.pmtiles`, a
  copy of `ne-regions.pmtiles` of the release v1.1.0 of map-jr/natural-earth-tiles (`pnpm run data`). The source has an
  empty `attribution`, because Natural Earth is in the public domain and needs no credit. Not in the MapLibre styles.
- Roads have an order that reads without their shields, by tone and width and not by color: a motorway is the darkest
  slate grey (the lightest grey in dark) and the widest, trunk and primary roads are a darker grey than before and wider
  at every zoom from 7, and secondary roads are lighter. Each has a halo of the land around it, as the major roads had,
  in place of a grey edge.
- Built-up land has a warm grey tint from zoom 8 (`landuse_urban`): homes, shops and offices, industry. A city reads as
  a city before its streets.
- Glaciers are a snow white on the light map, opaque, where they were a faint grey over the land, and a neutral pale
  grey in the dark, where they were a glare of white. (A blue-white was tried and did not read as snow.) Bare rock and
  scree (`landcover_rock`) and wetland (`landcover_wetland`) have colors of their own.
- A park has no outline below zoom 8, where the outlines of national forests made a mesh.
- Buildings fade in from zoom 13 to 14, where they appeared at once. They are footprints in the warm tone of 1.4 (a
  slate in dark, darker than the roads of their streets) to zoom 16 (`building` to the last zoom), then 3D from 15.5 to
  16.5, with shading on their walls: the walls of tall buildings no longer cover the streets of a map that is not
  tilted. Their color varies from zoom 13: each has one of seven steps of that tone by its id, halfway at zoom 13 and
  whole from 15, and is drawn toward the color that OSM gives it where it has one, such as the brick of Tokyo Station:
  12% at zoom 15 and 25% from 17.5 (30% in 3D, as a façade shows it; about half as much in dark). The tone is chosen by
  polygon where Map Jr. GL has the source option `geometrySeed` (map-jr/map-jr-gl#2988), which the source `openmaptiles`
  sets: the tiles merge touching buildings of one height into one feature, such as the rowhouses of Hoboken, and each
  house then has a tone of its own. Elsewhere, and in MapLibre GL JS, the tone is chosen by the id of the feature.
- Rail under the ground is a faint dashed line from zoom 13, with no ties, and only its main lines: the yards, sidings,
  spurs and crossovers of a station below ground are left out, which made Penn Station and Tokyo Station a knot of
  tracks. Above the ground, a yard, siding or spur is thinner and lighter than a main line, and has no ties.
- The colors of the POI badges, after an audit of how far apart they are: shops are a teal, as far from the blue of
  transport as from the green of parks, in place of a mustard yellow that was near the orange of food; education is a
  sienna, worship a grey violet and services a slate, which were three greys of brown and blue that looked alike. Food
  and parks keep their bright orange and green. A badge has a ring of a darker shade of its own color (82% of it), which
  keeps it apart from the light and the dark land, in place of a grey rim, and a brighter sheen at its top. The laptop
  of electronics is drawn at 85%, as it filled its badge more than the other glyphs.
- Pedestrian streets and squares, platforms and bridge decks (`road_area_pattern`) are flat fills with a fine edge, in a
  paving a little greyer than the land, a concrete grey and a light deck, where they were all one grey hatching, the
  same in both schemes, which also drew corridors under the ground. The image `pedestrian-hatch` is removed.
- Ferry routes are drawn, as a dashed blue line on the water from zoom 10 (`ferry`), and their names from zoom 12
  (`ferry_label`), in the italics of water. The names floated over the harbor of New York with no line under them, as
  the road labels took them.
- Fountains are not named as water (`water_name_point_non_ocean`): OpenMapTiles has the basin of a fountain as a lake,
  and the old town of Geneva had a dozen names of fountains in the blue italics of water from zoom 15. A name with the
  word for fountain in one of 13 languages is left out.
- Aerodromes that are not airports (a private or other field, or one with no IATA code) are named from zoom 11
  (`aerodrome_label_minor`), smaller, in a grey blue and with a smaller badge, below the airports.
- Rivers are drawn from zoom 8, and wider. The names of water are in italics, in a deep blue, and the names of the
  oceans are larger and spaced.
- The names of stations and airports in the light scheme are a darker blue (`#2b72d4`): their contrast with their halo
  was 2.9:1.
- A country of a lower rank is named in the type of the others, not in the italics of water.
- 3D terrain has a sky and fog in both schemes.

Street names are placed as in 1.4 only with a Map Jr. GL that fixes map-jr/map-jr-gl#2964: the 3D buildings have a color
of the zoom and of the feature, which makes Map Jr. GL 0.12.0 place fewer of them.

For work on the styles:

- `demo/index.html` (`pnpm run demo`): two styles side by side or under a swipe, with each global state, 3D terrain, the
  globe, the places of the catalog, and what is under a click. A tap on the tag of a map lists its errors by message,
  for a phone, which has no console, and the zoom of the view is shown on the map. A pushed branch can be shown at
  `https://raw.githack.com/map-jr/map-jr-styles/<branch>/demo/index.html`.
- `test/catalog.json`: about 60 places with zooms and tags for their kind, and `pnpm run compare`, which draws a style
  before and after a change at them, as a report with a slider and the pixels that changed.
- `pnpm run audit`: the contrast of the labels, the colors that are the same in both schemes, and the layers of each
  zoom.
- `pnpm run data` copies the files of `data/` that come from releases of other repositories (the region names), checked
  by their SHA-256; `scripts/publish.mjs` runs it before it uploads `data/`.

## 1.4.0 (2026-12-01)

- The artwork of 39 road shields is drawn at its size: the national highways of India, the Trans-Canada Highway, the
  expressways of Korea, the Arab Mashreq routes and others had a viewBox in millimetres, which Map Jr. GL drew as a
  speck under the number. Each file of `shields/artwork/` now has a viewBox in its pixels, from 0.
- The artwork of the Palisades Interstate Parkway (`US:PIPC`) loads: its file was not valid SVG. And 12 files (Maryland,
  South Carolina, the Kentucky parkways, the expressways of China) no longer name a `#state_outline` they do not have.
- The number on the artwork of a road shield is as large as fits in it, and no larger: it no longer runs past the
  edges of a narrow file (the arrowheads of Arizona and of the Bureau of Indian Affairs, the outline of Washington,
  the blossom of Taiwan, a number of 3 and 4 characters on a file of one size). The room of each file is the padding
  that OSM Americana gives it, and an ellipse inside it where Americana has one (`box` and `fit` in
  `shields/networks.json`).
- The number of a route of Washington, DC and of Oklahoma is readable: their artwork, which keeps the map of the
  District and the outline of the state, has a white cutout behind the number, where OSM Americana draws it across
  the lines with a white halo.
- A route of Michigan and of North Carolina is a white diamond with a black outline (`shield_diamond_2` to `_4`), as
  OSM Americana draws them, in place of the pill.
- An Interstate shield of 3 characters is narrower: 29 pixels in place of 33, as OSM Americana draws it (1.25 times
  as wide as the shield of 2), with the number at 9.5 pixels. One of 4 characters is 34 pixels in place of 38.
- Road shields have six more shapes of OSM Americana, for the 51 networks that it draws so: an upright hexagon (the
  motorways of Greece, Croatia, Serbia, Turkey, Cyprus and Malaysia), an upright octagon (Italy, Albania), a plate
  with a point down (Argentina, Uruguay, the Philippines), a trapezoid (the regional roads of Ontario, Nebraska),
  an escutcheon (Virginia, Puerto Rico, Nova Scotia, Hong Kong) and a fishhead (the state routes of Australia, the
  state highways of New Zealand), in place of the rounded rectangle.
- A route number that OSM Americana draws in another way than the rest of its network has that look
  (`overrideByRef`): the QEW of Ontario is blue on yellow, each lake of the Great Lakes Circle Tour has its logo,
  Michigan 185 is a brown diamond, Arkansas 980 and Georgia 515 and 520 have the colors of their signs, and five
  routes of the Yukon theirs. `shields/networks.json` has each as a network of its own, `<network>|<ref>`, and each
  `match` of the shield layer is on that name where a road has such a number. (Not the belts of Pittsburgh and the
  routes of Branson, which Americana draws with functions of its own.)
- A route with no number has the logo that OSM Americana draws for it (`noref`), where it is the first route of the
  road: the Natchez Trace and the Blue Ridge Parkway, the Florida, Kansas and Indiana turnpikes, the Great River Road
  and 10 more. The shield layer lets a road with no number through for those networks alone. (The New York Thruway
  and the Massachusetts Turnpike are the second route of their roads, after an Interstate, and the layer draws the
  first.) Not in the MapLibre styles, which have no artwork.
- A playground has the slide of Pinhead (`slide`) in place of the person on a swing.
- The name of a minor peak and of a pass is 0.6 em below its icon, as that of a major peak, in place of 1 em.
- The train in the white disc of a metro badge is larger: 10.8 pixels in place of 9.6.

## 1.3.0 (2026-12-01)

- Road shields are drawn again. A shield no longer stretches around its number: each shape is drawn for each number
  of characters (`shield_us_interstate_2`, `shield_us_interstate_3`), and the number is set in the middle of it, so
  the number of an Interstate or US Highway shield sits where it belongs and a number of 3 characters has a wider
  shield. The Interstate shield has a larger crown and a full blue field, and the US Highway shield has the outline of
  the sign: three points along the top, a slanted edge to each shoulder, and a waist under it. Each shield has a
  slight gradient, and a thin shade around a white outline, which keeps it visible on the light map.
- A sign keeps its colors in the dark scheme: a US Highway shield, a US state route and each other black number on a
  white sign are white in dark too. Only the neutral plate of a network that is not listed follows the scheme, and in
  light it has a grey outline in place of a black one.
- More road networks have the colors of their signs: 700, and 120 variants of them, in place of 207. A network that
  OSM Americana draws from artwork has a plate in the colors of the artwork: the New Jersey Turnpike is white on
  green, the Garden State Parkway yellow on green, a California route white on green, a Minnesota route white on blue
  with a yellow outline, a Kansas route black on yellow. A network below a country or a state is kept when its sign
  has colors of its own: the turnpikes, parkways and toll roads of the United States (`US:NJ:NJTP`,
  `US:PA:Turnpike`, `US:TX:NTTA`), the departmental roads of France (`FR:77:D-road`), the expressways of China, the
  prefectural roads of Japan. A variant of a network (`US:US:Truck`, `US:I:Express`, `US:CA:Business`) has the shield
  of its network in place of the neutral plate. The county roads of the United States keep the neutral plate.
- Road shields have the artwork of OSM Americana, for 229 networks that it draws from artwork and their variants:
  the spade of a California route, the keystone of Pennsylvania, the maple leaf of the Trans-Canada Highway, the logo
  of the New Jersey Turnpike. The artwork is not in the style: each file is an image of the style by its URL
  (`https://styles.map-jr.org/1/shields/<name>.svg`, 196 files), which the map requests when a road in view has its
  network. The image is the artwork, with the plate of the network after it in a `coalesce`, until the artwork has
  loaded and when it does not load. This needs a Map Jr. GL with the fix of
  [map-jr/map-jr-gl#2827](https://github.com/map-jr/map-jr-gl/issues/2827): Map Jr. GL to 0.11.0 draws the plates, as
  before, and the 33 logos that have no number. The MapLibre styles have the plates.
- POI icons are badges: a white glyph on a disc in the color of its category (food, shops, leisure, lodging, outdoors,
  health, education, worship, services, transport), with a gradient and a darker rim, the same in light and dark.
  Public transport has a rounded square, and a metro station a rounded square with a white disc cut in it, the train
  in the disc. The icon of an airport label is the badge too. A badge is 19 pixels, with a glyph of 13. See [POI icons](README.md#how-it-is-made).
- Elevation and Elevation · zero: a POI icon is chosen by the class and the subclass of the POI (`styles/poi.mjs`),
  and most glyphs are from [Pinhead](https://pinhead.ink) (CC0). A clinic has the icon of a doctor and not the hospital
  cross, a bookshop is not a library, a charging station is not a fuel pump, a metro station and a tram stop are not
  main-line stations, a nightclub is not a bar, a viewpoint, an embassy, a courthouse and an artwork have icons of
  their own, and a Christian, Muslim, Jewish or Hindu place of worship has its symbol. Shops have icons by kind:
  convenience, marketplace, mall, beauty, jewelry, optician, electronics, furniture, hardware, florist, gifts,
  alcohol, pets, outdoor gear, sweets. The sports have one icon, but golf, swimming and skiing. A theme park has an
  icon, where it had none.
- Elevation and Elevation · zero: no label for generic offices (an embassy and a government office keep theirs), post
  boxes, parcel lockers, telephones, waste baskets, recycling points, games (chess, billiards, escape rooms),
  dormitories, nursing homes, drinking water, shelters, brownfields, basins and zoo enclosures. Bus stops and stations
  are no longer drawn at zoom 14 by the POI layers: the transit layers draw them, stations from zoom 12 and stops from
  15.
- The peaks of rank 2 and of rank 3 and more are drawn: their layers compared the class of the peak with a number,
  and drew nothing. A volcano has an icon of its own, in Elevation and in Elevation · radar. A mountain pass is no
  longer drawn as a peak: it has the sign of a pass and the plain grey label of a minor peak, with its elevation, from
  zoom 9, in a layer of its own (`poi_peak_pass`) below the peaks.
- Elevation · radar draws the peaks as Elevation does: each with the triangle, and the peaks of rank 2 from zoom 9
  and of rank 3 from zoom 11 (they had the mountain icon, from zoom 4 and 10).
- Elevation: the global state `relief` (`true` by default) switches off the hillshade and the labels of peaks, as in
  Elevation · radar. With `relief` false and `terrain: null`, a map of Elevation is Elevation · zero and loads no
  elevation tiles.
- Elevation and Elevation · zero: the shaded relief of Natural Earth is brighter in dark (`raster-brightness-max` 0.7)
  and has no `raster-saturation` and no `raster-brightness-min`; the ice of the land cover has its light color in
  dark too; the dashed outline of parks is gone (the layer `park_outline` is removed).
- Elevation · radar: the water is `#d8dae2` in light and `#333e49` in dark.
- MapLibre styles: the sprite has 307 images, in 28 KB at 1x and 65 KB at 2x, where 1.2.1 had 293 images in 63 KB and
  154 KB. A badge and a sign have one image for both color schemes, and the PNG files have a palette of 256 colors:
  a gradient has a few steps less, and the plain colors are exact.
- Size: Elevation is 32 KB with gzip, where 1.2.1 was 27 KB, with the artwork, 700 networks in place of 207, and the
  badges. The shield layer names a network once in an expression, with the same lists in each expression; a badge is
  written short, and the paths of its glyph have one decimal; the SVG images have single quotes, which are one
  character in JSON. The OpenFreeMap styles draw the same.

## 1.2.1 (2026-11-25)

- `https://styles.map-jr.org/data/natural-earth-5.1.2.pmtiles`: a PMTiles archive of the countries and the states and
  provinces of Natural Earth 5.1.2 (public domain), for the PMTiles example of map-jr-gl. Its name has the version of
  the data, and each upload from `main` or a release writes it.
- Elevation and Elevation · zero load the shaded relief of Natural Earth from OpenFreeMap as WebP
  (`ne2sr/{z}/{x}/{y}.webp`) in place of PNG: the same 512-pixel tiles, with exactly the same pixels (the PNG tiles of
  OpenFreeMap are its WebP tiles decoded), at about a sixteenth of the bytes. The source, layer and paint are the
  same.

## 1.2.0 (2026-11-19)

- The styles are for map-jr-gl 0.9.0 or later: the peer dependency is now `>=0.9.0`. The filters of `map-jr:ssr` read
  `["zoom"]` as the zoom of the render, and `relief` in Elevation · radar is a global state in `visibility`, both of
  which map-jr-gl reads from 0.9.0. The styles still load in an older map-jr-gl, with the limits of 1.1.0. The
  layers, images and URLs are the same.

## 1.1.0 (2026-11-19)

- Elevation · color is renamed Elevation: `elevation-color.json` is now `elevation.json`, with the same layers. The
  old name is gone.
- Elevation · zero (`elevation-zero.json`): Elevation without the elevation tiles. It has no hillshade, no 3D terrain
  and no labels of peaks, and keeps the shaded relief of Natural Earth at low zooms.
- Elevation · radar: the global state `relief` (`true` by default) switches off the hillshade and the labels of
  peaks. map-jr-gl reads a global state in `visibility` after 0.8.0
  ([map-jr/map-jr-gl#998](https://github.com/map-jr/map-jr-gl/issues/998)); MapLibre GL JS from 5.16.0.
- MapLibre styles: Elevation, Elevation · zero and Elevation · radar for MapLibre GL JS 5.16.0 or later, at
  `/1/maplibre/<name>.json` and `@map-jr/styles/maplibre/<name>.json`. They have the same layers and global state,
  with the icons in a sprite (`/1/maplibre/sprite`) in the colors of each branch, and the Noto Sans glyphs of
  OpenFreeMap in place of the fonts of the system. See [MapLibre GL JS](README.md#maplibre-gl-js).
- Each style has `metadata["map-jr:ssr"]`, for the first view that the server renderer of map-jr-gl writes: a
  placeholder, like a blurred image while the map loads. It keeps the background, the large areas, the water, the
  main roads, the borders and the names of places, and leaves out the rest. With `tileZoomOffset: 2` (map-jr-gl
  after 0.8.0) it is 4 to 12 KB with gzip in most views, 86% smaller than without it. The map in the browser and
  MapLibre GL JS ignore it. See [Server render](README.md#how-it-is-made).

## 1.0.0 (2026-11-18)

The first release at `https://styles.map-jr.org/1/`.

- The styles Elevation · color, Elevation · radar, and the five styles of OpenFreeMap, each as one JSON file without
  white space, with its icons and road shields inside it.
- The two elevation styles draw their labels with the fonts of the system and load no glyph files. They need a
  map-jr-gl with commit `bd4d4ea`. MapLibre GL JS does not load them.
