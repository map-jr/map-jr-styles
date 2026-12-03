# Third-party material

The MIT licence in `LICENSE` covers what is written for this repository: the build (`build.mjs`, `lib/`, `scripts/`,
`test/`), the style modules (`styles/*.mjs`) and the shield templates (`shields/shapes.mjs`, `shields/shields.mjs`).
The material below comes from other projects and keeps its own terms. `dist/` is built from both.

| Material | From | Terms |
|---|---|---|
| `icons/upstream/*.svg` | [openfreemap-styles](https://github.com/hyperknot/openfreemap-styles), the liberty and bright icon sets | `icons/upstream/LICENSE-liberty.md`, `icons/upstream/LICENSE-bright.md` |
| `icons/extra/*.svg` | Glyphs of [Maki](https://github.com/mapbox/maki), on the disc of the sprite icons | CC0 1.0: `icons/extra/LICENSE-maki.txt` |
| `icons/pinhead/*.svg` | Icons of [Pinhead](https://pinhead.ink) by Wayside Mapping, at the version in `icons/pinhead/VERSION` | CC0 1.0: `icons/pinhead/LICENSE` |
| `styles/src/openfreemap/*.json` | [openfreemap-styles](https://github.com/hyperknot/openfreemap-styles), at the commit in `styles/src/openfreemap/COMMIT` | BSD 3-Clause for the style code and CC-BY 4.0 for the design: `styles/src/openfreemap/LICENSE*.md` |
| `styles/src/elevation.json` | Based on [OSM Liberty](https://github.com/maputnik/osm-liberty), with the tiles and the sprite of OpenFreeMap | BSD 3-Clause for the style code and CC-BY 4.0 for the design, as `styles/src/openfreemap/LICENSE-liberty.md` |
| `styles/src/elevation-atlas.json` | Written for this repository, on the layers of the Natural Earth base map, with the colors of Elevation | MIT (`LICENSE`) |
| `styles/src/elevation-radar-atlas.json` | Written for this repository: the layers of `styles/src/elevation-atlas.json`, with the colors of Elevation Radar | MIT (`LICENSE`) |
| `styles/src/elevation-radar.json` | Based on a style of the OpenMapTiles family; the closest is [MapTiler Basic](https://github.com/openmaptiles/maptiler-basic-gl-style) | BSD 3-Clause for the style code and CC-BY 4.0 for the design |
| `data/natural-earth-5.1.2.pmtiles` | Countries and states and provinces at 1:50m of [Natural Earth](https://www.naturalearthdata.com/) 5.1.2, made into vector tiles (zoom 0 to 6) by `scripts/natural-earth-pmtiles.mjs` of [map-jr-gl](https://github.com/map-jr/map-jr-gl) | Public domain |
| `data/ne-regions-1.2.0.pmtiles` and its tiles, `data/ne-regions-1.2.0/` (copied from a release, not in the repository) | The regions (mountain ranges, deserts, plateaus and others, as one point each) of [Natural Earth](https://www.naturalearthdata.com/) 5.1.2 at 1:10m, made into vector tiles (zoom 0 to 5) by `scripts/regions.py` of [natural-earth-tiles](https://github.com/map-jr/natural-earth-tiles) | Public domain |
| `data/ne-basemap-1.3.0.pmtiles` and its tiles, `data/ne-basemap-1.3.0/` (copied from a release, not in the repository) | The sea, lakes, rivers, glaciers, built-up areas, borders, roads, railways, airports, peaks and the names of places and waters of [Natural Earth](https://www.naturalearthdata.com/) 5.1.2 at 1:10m, and the borders of countries of the [Large Scale International Boundaries](https://geodata.state.gov/) (LSIB 11.4) of the Department of State, made into vector tiles (zoom 0 to 7) by `scripts/basemap.py` of [natural-earth-tiles](https://github.com/map-jr/natural-earth-tiles) | Public domain (the LSIB: a work of the United States government) |
| `data/us-detail-1.3.0.pmtiles` and its tiles, `data/us-detail-1.3.0/` (copied from a release, not in the repository) | The borders of states and counties and the urban areas of the [cartographic boundary files](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html) of the Census Bureau at 1:500,000, and the water areas and the primary and secondary roads of [TIGER/Line](https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html) 2026, made into vector tiles (zoom 7 to 10) by `scripts/usdetail.py` of [natural-earth-tiles](https://github.com/map-jr/natural-earth-tiles) | Public domain (works of the United States government) |
| The outline of the US Route shield in `shields/shapes.mjs` | The proportions of [US_blank.svg](https://commons.wikimedia.org/wiki/File:US_blank.svg) of Wikimedia Commons, a drawing of the sign of the MUTCD | Public domain |
| `shields/artwork/*.svg` | The shield artwork of [OSM Americana](https://github.com/osm-americana/openstreetmap-americana) (its folder `icons/`), made small, some of it in other colors. Some of it depicts logos or insignia that may be subject to trademark restrictions when used outside the context of a map, as Americana says | CC0 1.0 |
| `shields/networks.json` | Made from the shield definitions of [OSM Americana](https://github.com/osm-americana/openstreetmap-americana) (`https://americanamap.org/shields.json`), and from the colors of its shield artwork (`https://americanamap.org/sprites/`) | CC0 1.0 |

Map data shown with the styles: OpenFreeMap, © OpenMapTiles, data from OpenStreetMap; terrain © Mapterhorn.
Elevation Atlas and Elevation Radar Atlas show only Natural Earth, which is in the public domain and needs no credit.
