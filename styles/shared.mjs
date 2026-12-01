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

