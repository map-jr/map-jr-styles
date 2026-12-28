# The cartography of Elevation

The audit of the style Elevation (and Elevation Zero, which shares its build), the rules of its design, what is
left to do, and what Map Jr. GL and new data could add. It is written for the next person, or session, that works on
the look of the map: read it before a change, and add to it after one.

The aim is a map that holds its own beside Apple Maps and Google Maps at every zoom and in every kind of place, with
the data that it has: the OpenMapTiles schema of OpenFreeMap, the elevation tiles of Mapterhorn, Natural Earth, and
what Map Jr. GL can draw.

## How to work on the look

1. **See it.** `pnpm run demo` (see the README) shows the built style beside the release, side by side or under a
   swipe, in both schemes, with each global state, 3D terrain and the globe. A click shows the layers under it.
2. **Change it** in Maputnik and `pnpm run apply-edit`, or in `styles/src/elevation.json` and the dark `PAIRS` of
   `styles/elevation.mjs`. A light color belongs in the source, its dark color in `PAIRS`; a layer that needs a source
   of its own is made in `lib/terrain.mjs`. A quick way to try a palette is to edit `dist/styles/elevation.json` in a
   script, save it, and give it to `apply-edit`, which writes it to the sources and checks that the build gives it.
3. **Judge it at every kind of place.** `pnpm run compare` draws the last commit and the change at the places of
   `test/catalog.json`, in light and dark, and its report puts the views that changed most first. Look at the ones you
   did not mean to change, too. A tag draws a kind of place: `pnpm run compare glacier desert ocean`.
4. **Check what the eye misses.** `pnpm run audit` lists labels with a contrast below 3:1 and colors that are the same
   in both schemes. Run it on each style; it found the transit labels below.
5. **Write it down**: the changelog, and this file.

To try an idea that is not a palette (another hillshade method, a new layer), write a copy of the built style with
the change and pass it to `--after`: `node test/compare.mjs --before dist/styles/elevation.json --after variant.json alps`.

## Rules

- **The relief first.** It is a terrain map: the hillshade, the contour lines, glaciers, rock and the depth of the sea
  carry it. Everything else is quieter than the ground in the mountains, and roads do not hide it.
- **One hierarchy for roads, readable without shields, by tone and width.** A motorway is the darkest grey (a slate)
  and the widest road; trunk and primary roads a mid grey; secondary roads lighter; streets white with a casing. Each
  major road has a halo of the land, not a grey edge, so it stays one clean line at middle zooms. In dark the order is
  the same with the lightest grey for motorways. No color for roads: an amber for motorways was tried and turned down,
  as it took the eye from the relief.
- **Colors of the ground as it is.** Glaciers are blue-white; rock a light grey; wetland a teal green; built-up land
  a faint neutral grey; the sea darkens with depth. Greens stay vivid (those of OSM Liberty): calmer sage greens were
  tried and turned down, as they made the map dull, and warm beiges for towns and buildings made the ground yellow.
- **Water is named in italics**, in a deep blue of the water; oceans larger and spaced. Physical regions are in
  small, light, spaced italic capitals in a soft brown, as an atlas names them. Places are upright. States and
  neighbourhoods are spaced capitals, upright, in a muted red.
- **Dark is the same map under moonlight**, not an inverted one: the green base land of the dark branch stays, snow is
  a grey-blue and not a white glare, water is blue. Every color has a dark value (`pnpm run audit`).
- **Every label reads**: a contrast of at least 3:1 with its halo, or with the land when it has none. That holds for
  quiet labels too: the names of regions are kept quiet by a light, small italic, not by a faint color (at 2.4:1 they
  were too faint to read), and a soft halo (1.6 px, blurred) sets them apart from the relief and the borders.
- **The lowest labels yield.** Contour labels and region names are the lowest symbol layers, so that the names of
  places, roads and peaks win where they meet.

## The audit

The baseline is release 1.4.0, drawn at the places of `test/catalog.json`. Each finding has what was done in 1.5.0,
or that it is open.

### World and continents (zoom 1 to 5)

| Finding | Status |
|---|---|
| The sea was one flat blue, where Apple and Google show its depth. | Tried: the bathymetry of Natural Earth (`water_depth`), turned down. |
| No names of mountain ranges, deserts or basins: at zoom 3 the Andes, the Sahara and the Amazon had no name. | Done: `region_label`, the regions of Natural Earth. |
| Countries of rank 3 and lower were in italics, the type of water. | Done: upright, as the others. |
| Regions of each country (the voivodeships of Poland, the regions of France) fill Europe at zoom 4, as densely as the states of the US. | Open: the `state` layer could take only a rank of 1 or 2 below zoom 5. |
| The shaded relief of Natural Earth and the hillshade of the elevation tiles are drawn together to zoom 6, and the hillshade is grainy at zoom 3 to 5. | Open: a lower `hillshade-exaggeration` below zoom 6, or the hillshade from zoom 5. |
| The shaded relief of Natural Earth, whose images end at zoom 6, was drawn over the whole map at every zoom above, as a faint tint that slowed down each frame. | Done in 1.9.1: it fades out from zoom 6 to 8. |
| The tiles of the shaded relief of OpenFreeMap have a column of transparent pixels at 180° at zooms 0, 1, 3 and 5. | Open: `ne2sr.pmtiles` of [map-jr/natural-earth-tiles](https://github.com/map-jr/natural-earth-tiles) has none (below). |
| The ocean names of OpenMapTiles are few and placed late. | Open: the marine areas of Natural Earth (below). |

### Mountains, glaciers, deserts (zoom 6 to 14)

| Finding | Status |
|---|---|
| No contour lines: the slope of a mountain was only its shading. | Done: `contour_ft` and `contour_m` from zoom 11, in the unit of `elevation-unit`, with labels from zoom 12. |
| Glaciers were the color of the land on the light map (Vatnajökull, Mont Blanc) and a white glare in the dark. | Done: blue-white, and grey-blue in dark. |
| Bare rock and scree above the tree line had no color; nor had wetland. | Done: `landcover_rock`, `landcover_wetland`. |
| Lime greens of OSM Liberty. | Kept: sage greens were tried and were dull. |
| 3D terrain had no sky. | Done: a sky and fog in both schemes. |
| A desert is the color of the land (the Sahara at zoom 5.5 is white): OpenMapTiles has sand only where OSM maps it. | Open: a hypsometric or land-cover tint at low zooms (below). |
| `hillshade-method` `multidirectional` was tried (four lights at 30°): softer, but the Alps lose their depth. | Kept `standard`. |
| Contour lines in flat cities by the sea (London, Venice) are faint lines that follow the coast. | Partly: the 0 line has no label. Open: a contour option of Map Jr. GL (below). |
| Low "peaks" in flat land get the orange of the highest peaks: the rank of OpenMapTiles is by tile, so "Sandy Mound (3 ft)" in the Everglades is a rank 1 peak. | Open: the style of rank 1 only for a peak above some height, or of a prominence (not in the tiles). |
| A pass in a city ("Col de la Chapelle", Paris) has the sign of a mountain pass. | Open: passes below some height from zoom 13. |

### Cities and roads (zoom 9 to 17)

| Finding | Status |
|---|---|
| Roads had no hierarchy: motorways, trunk and primary roads were greys of one tone; Houston's freeways read as streets. | Done: darker, wider slate motorways, mid grey primary roads that are wider at middle zooms, lighter secondary roads, each with a halo. (Amber motorways and white primary roads with a beige casing were tried first and turned down.) |
| A city did not read as a city before its streets (Paris at zoom 10 was the color of the land). | Done: `landuse_urban`. |
| The walls of tall buildings covered the streets of a map that was not tilted (Manhattan, Shibuya at zoom 15 to 17). | Done: footprints to zoom 16, then 3D, with shading on the walls. |
| Buildings were the color of the land on the light map. | Done: a light grey footprint with an outline. |
| The names of stations and airports had a contrast of 2.9:1 with their halo. | Done: `#2b72d4`. |
| Rivers were drawn from zoom 11. | Done: from zoom 8, wider. |
| Minor roads in dark are a little darker than the buildings at zoom 17. | Open. |
| POI badges: shops were a mustard yellow next to the orange of food, with a white glyph at 2.3:1, and education, worship and services were three alike greys; on the dark land a badge had no edge. | Done: a new palette (`pnpm run audit` lists it) and a ring of a darker shade of each color. A light ring was tried and turned down. |
| Fountains were named as lakes, in the italics of water: a dozen in the old town of Geneva from zoom 15. | Done: a name with the word for fountain (13 languages) is left out. OpenMapTiles has no other way to tell a fountain from a pond. |
| Buildings vary by id in Manhattan but not in Hoboken, where every rowhouse has one tone. OpenMapTiles merges the touching buildings of a tile that have the same attributes (height, no `colour`) into one feature: the z14 tile of Hoboken has 37 building features, one of them with 4,140 polygons and one id. | Done: the source has `geometrySeed` and the tone reads `$seed`, a number for each polygon ([map-jr/map-jr-gl#2988](https://github.com/map-jr/map-jr-gl/pull/2988), from the proposal [#2967](https://github.com/map-jr/map-jr-gl/issues/2967)), and falls back to the id where the library has no seed. |
| Every track under Penn Station and Tokyo Station was drawn as at the ground: four levels of tracks, yards and crossovers. | Done: only main lines below ground, faint and dashed; yards and sidings thinner at the ground. |
| Buildings were one flat tone, a slab over a whole block. | Done: seven steps of a neutral grey by id that grow from zoom 15.5 to 17.5, and up to 25% of the OSM color (30% in 3D). A mix of warm and cool tones was tried and looked like beige and stone. |
| Pedestrian squares, platforms and bridge decks had one grey hatching, the same in dark, and corridors under the ground had it too. | Done: flat fills with an edge, by kind. |
| Ferry names floated over the harbor of New York, with no route drawn. | Done: dashed routes from zoom 10, names from zoom 15. |
| 3D buildings show only when the map is tilted in Apple Maps. Here they start at zoom 16 whatever the pitch, so a map tilted at zoom 15 has flat buildings (as Google, from zoom 17). | Open: needs `["pitch"]` in paint expressions (below). |

### Elevation Atlas

The same rules on Natural Earth alone (see the README). What differs, and why:

- The shaded relief of Natural Earth is the only relief, so it stays at 0.3 to 0.45 of opacity above zoom 6, where
  Elevation Zero fades it to 0.1 under the land cover of OpenStreetMap.
- A place is a dot and a name at every zoom, as an atlas has it: there are no streets to show where a city is, only the
  built-up areas of Natural Earth. A city is shown from the `min_zoom` of Natural Earth (a large one from the zoom
  before), a country and a sea from the zoom before their `min_label`.
- Roads have the hierarchy of Elevation from zoom 5: a motorway is an expressway of Natural Earth, a major highway a
  primary road, and the rest are light lines. Shields from zoom 7.
- From zoom 7 the United States is drawn from the data of the Census Bureau (`us-detail.pmtiles`): the borders of
  states and counties and the urban areas at 1:500,000, and the roads of TIGER, in the same layers and look as those of
  Natural Earth, which stop at zoom 7 there. TIGER has many more US and state routes than Natural Earth has highways,
  so they come in a zoom apart: Interstates and US routes at 7, state routes at 8, the others at 9; at the seam the map
  gains about as many roads as a zoom of Natural Earth does. The water is that of TIGER too, within about 20 km of the
  United States: the layer `water` gives way there from zoom 7, as does `land` (its small islands are holes in the
  water of TIGER). Open: the rivers drawn as lines are still those of Natural Earth, which can run a few hundred metres
  beside the water of TIGER (the Rio Grande at Laredo); a river on the border with Canada or Mexico has only its half in
  the United States.
- The borders of countries are those of the LSIB (in the base map): solid where the LSIB has an international
  boundary, dashed (`disputed`) for its other lines and for the lines of Natural Earth where the LSIB has none.
- The counties of the United States (the admin-2 of Natural Earth) are a detail for a map zoomed in, not a level of the
  map: their borders are the dashed line of the states, thinner (0.4 to 1 px) and at half its opacity, fading in from
  zoom 7 to 8, under the borders of states. Their names are in the muted red of the states, in regular spaced capitals
  (as Elevation names neighbourhoods), small, from zoom 8 for the large counties of the West and 9 for the rest, and
  just above the names of waters, so that places, shields and airports win where they meet. Elevation Radar Atlas has
  the borders as a fainter line of its states, and no names, as it has none for states.
- Open: the names of countries are the English names of Natural Earth ("United States of America", where OpenMapTiles
  has "United States"); Natural Earth has few towns, so the map is empty from zoom 9; a state route has the plate, as
  Natural Earth does not say its state.

### Elevation Radar Atlas

Elevation Radar on the layers of Elevation Atlas. The shaded relief of Natural Earth is tinted by climate (green,
tan) on flat land too, where the hillshade of Radar is flat and white: in grey, with a contrast of 0.45 and a raised
black (`raster-brightness-min` 0.4) in light, and a lowered white (`raster-brightness-max` 0.3) in dark, flat land
comes near the land and the mountains keep their shade. Natural Earth ranks few peaks: those of ranks 1 to 3 (about
25) are in brown from zoom 4, as the highest peaks of Radar; Longs Peak is rank 6, in grey from zoom 7. The cities
have no dot, as in Radar; the names of states, waters and regions and the road shields are left out, as Radar has
none. Open: the dark map is a little lighter than Radar where the relief is.

### Elevation Radar

`pnpm run audit elevation-radar` finds `label_road` with the same halo in both schemes. Open.

## What Map Jr. GL could add

0. **A bug: a `to-color` that fails inside a color `interpolate` drops the whole tile**
   ([map-jr/map-jr-gl#2918](https://github.com/map-jr/map-jr-gl/issues/2918)), where MapLibre GL JS draws that
   feature in the default color. Some buildings of OpenMapTiles have a `colour` that is not a color; the style gives
   each `to-color` a fallback, which avoids it. The fallback can stay after the fix.

Each would let a style do what it cannot now. Proposals to file at
[map-jr/map-jr-gl](https://github.com/map-jr/map-jr-gl/issues), with this file as the reason.

1. **`["pitch"]` in paint and layout expressions.** Apple shows 3D buildings and hides the walls of tall buildings
   when the map is not tilted; a style could fade `fill-extrusion-opacity` with the pitch, and keep footprints flat
   looking down. It would also let contour labels and region names give way on a tilted map.
2. **One contour source for both units.** `multiplier` and `thresholds` as expressions of the global state, or a
   source that gives `ele` in feet and in metres, so that a style does not need two sources and two sets of layers.
3. **Contour lines that leave out flat ground**: an option such as `minRelief` (no lines in a tile, or a cell, whose
   heights vary by less than that), or a property of each line with the relief around it, so that a style can fade
   them in flat cities by the sea, where they follow the coast and the rivers.
4. **Hillshade at low zooms without grain**: a `hillshade-blur`, or a resampling of the elevation tiles one zoom lower
   below a zoom, as the source option `overzoom` of a contour source does.
5. **Hillshade and color relief in the server renderer.** The placeholder of an elevation style has no relief now (the
   layers are `hidden`); a coarse hillshade from a low zoom would make the first view look like the map.
6. **A swipe and a side-by-side control** in `@map-jr/map-jr-gl/controls`: two maps that follow each other, as
   `demo/index.html` does with `onViewChange` and `patch`. Useful to any style author and any app that compares.
7. **A record of the labels that were not placed**, by layer, in the `stats` event or a query, so that a script can
   count what each zoom drops and a review can see where a layer crowds out another (collision boxes are a decision
   not to draw, which this would not need).
8. **Text along a curve of a region** (`symbol-placement` along the axis of a polygon), so that the name of a range
   follows its spine, as an atlas sets it. A point now has to stand for the Rocky Mountains.

## New data

What the tiles of OpenFreeMap cannot give, from sources that are free and can be put in the bucket of
`styles.map-jr.org` (the folder `/data/`, which `scripts/publish.mjs` uploads from `data/`), or that are fast and free
to load from where they are.

| Data | What it gives | How | Status |
|---|---|---|---|
| Natural Earth bathymetry, 1:10m | The depth of the sea in bands | An archive of 5 MB with tippecanoe | Tried and turned down |
| Natural Earth regions, 1:10m | Names of ranges, deserts, plateaus, basins in 25 languages | `ne-regions.pmtiles` of [natural-earth-tiles](https://github.com/map-jr/natural-earth-tiles), unpacked into `/data/ne-regions-1.2.0/{z}/{x}/{y}.pbf` by `scripts/data.mjs` | Done |
| `ne2sr.pmtiles` of [map-jr/natural-earth-tiles](https://github.com/map-jr/natural-earth-tiles) (release v1.0.0, 19 MB) | The shaded relief without the seam at 180°, at 512 pixels | Add it to `DATA` of `scripts/data.mjs`, which copies files of releases to `data/` by their SHA-256 and unpacks them into folders of tiles, as it does the regions; its tiles are WebP, which `unpack` would write as they are (no gzip, `.webp`), and the tiles URL of `natural_earth_shaded_relief` would point at the folder. | Proposed |
| Natural Earth marine areas, 1:10m | The names of seas, gulfs, bays and straits at low zooms, where OpenMapTiles has few | In `ne-basemap.pmtiles` of natural-earth-tiles (`water_name`), which Elevation Atlas reads; Elevation could show them where `water_name` has none (by class, or below zoom 6) | Proposed for Elevation |
| Natural Earth glaciated areas and ice shelves, 1:10m | Glaciers at zoom 0 to 6, where the land cover of OpenMapTiles has few | In `ne-basemap.pmtiles` (`landcover`), as above | Proposed for Elevation |
| GEBCO grid (public domain, with credit) as Terrarium tiles | A seafloor with relief, smooth depth with `color-relief` and hillshade under the sea, as Apple Maps has | A raster-dem archive of zoom 0 to 7 (some hundreds of MB), built in natural-earth-tiles, read with `pmtiles://` | Proposed |
| A hypsometric tint from the elevation tiles (`color-relief`) | Deserts and high plateaus with a color at low zooms; the full color terrain of the README | No new data: a `color-relief` layer at zoom 0 to 8 with low opacity. It needs a careful palette, since height is not dryness (the Sahara is low) | To try |

## Notes for the next session

- `test/catalog.json` is the list of places to judge the style by. Add a place when a finding comes from one that is
  not there, with a note of what to look at.
- The views of `test/views.json` are for `pnpm run preview`, which draws both schemes side by side; `compare` and the
  catalog are newer and faster (they wait for the map to be idle).
- The software WebGL of the container draws 3D terrain slowly: a view at a pitch can need `TIMEOUT=90000`.
- tippecanoe 2.49 leaves out most points of a layer whose features have a `minzoom` of tippecanoe, and its label
  points of polygons are made after simplification: `scripts/regions.py` of natural-earth-tiles makes its own points
  and gives each feature every zoom.
