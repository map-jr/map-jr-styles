// What both styles share.
import {readFileSync} from 'node:fs';

/**
 * The folder of the artwork of the road shields (shields/artwork/), in the folder of the major version, where
 * scripts/publish.mjs uploads it. (And in /@main/ for the styles of the main branch, which the script changes.)
 */
export const SHIELDS = `https://styles.map-jr.org/${JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version.split('.')[0]}/shields/`;

/** The dark value of each icon color, by slot and light value. */
export const ICON_DARK = {
    color: {'#725a50': '#dfbe92', '#5d60be': '#a3a6f2', '#76a723': '#9ccb4e', '#d97200': '#f0a04b', '#ba3827': '#f07f6e', '#fff': '#e4e9e9', '#444': '#c0cdd0', '#000': '#c0cdd0', '#818181': '#82919c', '#9ab660': '#9ccb4e'},
    background: {'#fff': '#22303a', '#4898ff': '#2f6fc4', '#ddddbd': '#203b35'},
    border: {'#bbb': '#5b6b76', '#fff': '#22303a', 'rgba(255,255,255,0.25)': 'rgba(34,48,58,0.35)', '#3a3836': '#17232c'},
};

/** The neutral road shield plate, for a network with no look of its own. */
export const PLATE = {
    light: {background: '#ffffff', border: '#878d93', text: '#3b4046'},
    dark: {background: '#2a3842', border: '#8795a0', text: '#e1e8ea'},
};

/**
 * The badges of the POI icons: a white glyph on a disc in the color of its category, or on a rounded square for
 * public transport (`tiles`). The colors are the same in the light and in the dark scheme. A class that no category
 * lists gets the category of the color that its icon has in the sprite (`byColor`). `icons` are the icons that a
 * layer names, with the class whose badge they are, and `skip` the icons that a POI layer does not draw.
 */
export const BADGES = {
    tiles: ['aerialway', 'airfield', 'airport', 'bus', 'ferry', 'heliport', 'railway', 'railway_light', 'railway_metro'],
    icons: {airport_11: 'airport'},
    // (Icons of the sprite that are plain shapes, and no POI class.)
    skip: ['circle', 'circle_stroked', 'cross', 'dot', 'marker', 'square', 'square_stroked', 'star', 'star_stroked', 'triangle', 'triangle_stroked', 'wetland_bg'],
    byColor: {'#d97200': 'food', '#76a723': 'outdoors', '#5d60be': 'shop', '#725a50': 'services', '#ba3827': 'health', '#fff': 'transport', '#444': 'transport'},
    categories: {
        food: {color: '#ee7d22'},
        shop: {color: '#e0a011', classes: ['alcohol_shop', 'butcher']},
        leisure: {color: '#dc5195', classes: ['amusement_park', 'aquarium', 'art_gallery', 'attraction', 'castle', 'cinema', 'gaming', 'monument', 'museum', 'stadium', 'theatre', 'zoo', 'billiards', 'chess', 'escape_game', 'table_soccer']},
        lodging: {color: '#8a68d6', classes: ['lodging']},
        outdoors: {color: '#3fa552', classes: ['campsite', 'dog_park', 'playground', 'ranger_station', 'shelter']},
        health: {color: '#e5493f', classes: ['pharmacy']},
        education: {color: '#a8794c', classes: ['college', 'library', 'school']},
        worship: {color: '#93847a', classes: ['cemetery', 'place_of_worship', 'religious_christian', 'religious_jewish', 'religious_muslim']},
        services: {color: '#70839a', classes: ['atm', 'bank']},
        transport: {color: '#2f80ed', classes: ['bicycle', 'bicycle_parking', 'bicycle_rental', 'motorcycle_parking']},
    },
};
