// Road shields: the look of each road network. The shapes are in shapes.mjs.
//
// `route_1_network` of the OpenMapTiles layer `transportation_name` names the network of the first route of a road.
// A network that is not listed here gets the neutral plate of the style.

import {readFileSync} from 'node:fs';

const US_STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ').map(s => 'US:' + s);
// The sign colors of OSM Americana.
const BLUE = '#003f87', RED = '#bf2033', GREEN = '#006747';
// A black number on a white sign. It is white in the dark scheme too, as the sign is.
const SIGN = {background: '#ffffff', border: '#000000', text: '#000000'};

/**
 * Networks whose look is set by hand: shields that Americana draws from artwork, and networks of the OpenFreeMap
 * tiles that its definitions do not have. They win over shields/networks.json.
 * `color` is a second color of the shape (the crown of an Interstate shield).
 */
const MANUAL = [
    {shape: 'us_interstate', background: BLUE, color: RED, border: '#ffffff', text: '#ffffff', networks: ['US:I']},
    {shape: 'us_highway', ...SIGN, networks: ['US:US']},
    // The outline of the District as a diamond, with the number inside it. (The artwork of Americana has the outline
    // inside a square, and the number across its lines.)
    {shape: 'diamond', ...SIGN, networks: ['US:DC']},
    // White on blue is the sign of the Autobahn; the shade is the blue of Americana.
    {shape: 'hex', background: BLUE, border: '#ffffff', text: '#ffffff', networks: ['BAB']},
    // In Americana: an upright octagon (Italy), a fishhead (New Zealand) and an upright hexagon (Serbia), with these colors.
    {shape: 'hex', background: GREEN, border: '#ffffff', text: '#ffffff', networks: ['IT:A-road']},
    {shape: 'rect', background: RED, border: '#ffffff', text: '#ffffff', networks: ['NZ:SH']},
    {shape: 'rect', background: GREEN, border: '#ffffff', text: '#ffffff', networks: ['RO:A', 'RS:motorway']},
    // The Trans-Canada shield is a white maple leaf with a green outline and a green number.
    {shape: 'rect', background: '#ffffff', border: GREEN, text: GREEN, networks: ['CA:transcanada']},
    // The real shield is green with a red band at the top, which the plate does not have.
    {shape: 'rect', background: GREEN, border: '#ffffff', text: '#ffffff', networks: ['CN:expressway']},
    // Not confirmed: a red plate for Swiss motorways is from memory.
    {shape: 'rect', background: RED, border: '#ffffff', text: '#ffffff', networks: ['CH:motorway', 'ch:motorway']},
    // The sign of the Asian Highways has no fixed color. This is the color the OpenStreetMap routes carry in the tiles.
    {shape: 'rect', background: '#000081', border: '#ffffff', text: '#ffffff', networks: ['AsianHighway', 'AH']},
];

/**
 * The look of each network: MANUAL, then shields/networks.json (made by scripts/update-shields.mjs from Americana),
 * then the pill for a US state that neither has. A variant of a network (US:US:Truck of US:US) has the look of its
 * network. Each keeps the colors of the real sign in both color schemes; only a network that is not listed follows
 * the scheme, with the neutral plate of the style.
 */
const {looks, variants, artwork} = JSON.parse(readFileSync(new URL('./networks.json', import.meta.url), 'utf8'));
const taken = new Set();
export const NETWORKS = [...MANUAL, ...looks, {shape: 'pill', ...SIGN, networks: US_STATES}]
    .map(n => ({...n, networks: n.networks.filter(x => !taken.has(x) && taken.add(x))})).filter(n => n.networks.length);
for (const [variant, network] of Object.entries(variants)) if (!taken.has(variant)) NETWORKS.find(n => n.networks.includes(network))?.networks.push(variant);

/**
 * The artwork of a network, by the name of the network: `{images, text, offset, notext}`, the files of
 * shields/artwork/ (see scripts/update-shields.mjs). A variant of a network has the artwork of its network. A network
 * with a shape that is drawn here (the Interstate and the US Highway shield, the diamond of DC) has none.
 */
const drawn = new Set(NETWORKS.filter(n => ['us_interstate', 'us_highway', 'diamond'].includes(n.shape)).flatMap(n => n.networks));
export const ARTWORK = new Map(artwork.flatMap(({networks, ...a}) => networks.filter(n => !drawn.has(n)).map(n => [n, a])));
for (const [variant, network] of Object.entries(variants)) if (!ARTWORK.has(variant) && !drawn.has(variant) && ARTWORK.has(network)) ARTWORK.set(variant, ARTWORK.get(network));
