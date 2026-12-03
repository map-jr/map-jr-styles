// The POI icons of the elevation styles: which icon each POI of the tiles gets, by its `class` and its `subclass`
// (the OSM value), and which POIs get no label at all. lib/poi.mjs turns it into the `icon-image` of the POI layers.
//
// An icon is a badge: a white glyph on a disc in the color of its category, or another shape (`SHAPES`). A glyph is a Pinhead icon (icons/pinhead/, by its id), or `sprite:<name>`, the glyph of the
// sprite icon `<name>_11` (icons/upstream/, icons/extra/).
//
// Each icon lists its `tags`: a class ("bank") takes every POI of the class that no other icon takes by its subclass;
// a class and a subclass ("shop/convenience") takes those POIs alone. A class that no icon lists draws no icon.

/**
 * The color of each category, the same in the light and in the dark scheme, each apart from the others in hue or in
 * lightness (`pnpm run audit` lists them). Shops are a teal, as far from the blue of transport as from the green of
 * parks, as a yellow dark enough for a white glyph is a muddy mustard beside the orange of food. Education is a
 * sienna, worship a grey violet and services a slate, which were three greys of brown and blue that looked alike.
 */
export const CATEGORIES = {
    food: '#f07c1b', shop: '#0aa0a0', leisure: '#d6448c', lodging: '#8659d4', outdoors: '#3fa552', health: '#d93345',
    education: '#a35a26', worship: '#857089', services: '#536a80', transport: '#2f7de8',
};

/**
 * The icons that have another shape than the disc: public transport has a rounded square, and the metro a rounded
 * square with a white disc cut in it, the glyph in the disc (lib/badges.mjs).
 */
export const SHAPES = {rail: 'tile', metro: 'cutout', tram: 'tile', bus: 'tile', ferry: 'tile', aerialway: 'tile', airport: 'tile'};

// The sports of the tiles (a class of its own when a sports centre or a pitch has one), but those with an icon.
const SPORTS = ['american_football', 'archery', 'athletics', 'australian_football', 'badminton', 'baseball', 'basketball',
    'beachvolleyball', 'bmx', 'boules', 'bowls', 'boxing', 'canadian_football', 'canoe', 'climbing', 'climbing_adventure',
    'cricket', 'cricket_nets', 'croquet', 'cycling', 'disc_golf', 'dog_racing', 'equestrian', 'fatsal', 'field_hockey',
    'free_flying', 'gaelic_games', 'gymnastics', 'handball', 'hockey', 'horse_racing', 'horseshoes', 'ice_hockey', 'judo',
    'karting', 'korfball', 'long_jump', 'model_aerodrome', 'motocross', 'motor', 'multi', 'netball', 'orienteering',
    'paddle_tennis', 'paintball', 'paragliding', 'pelota', 'racquet', 'rc_car', 'rowing', 'rugby', 'rugby_league',
    'rugby_union', 'running', 'sailing', 'shooting', 'shooting_range', 'skateboard', 'soccer', 'surfing', 'table_tennis',
    'team_handball', 'tennis', 'volleyball', 'yoga'];

const icon = (category, glyph, ...tags) => ({category, glyph, tags});
export const ICONS = {
    restaurant: icon('food', 'fork_beside_table_knife', 'restaurant'),
    fast_food: icon('food', 'burger', 'fast_food'),
    cafe: icon('food', 'handled_teacup_and_saucer', 'cafe'),
    bar: icon('food', 'sprite:bar', 'bar'),
    nightclub: icon('food', 'eighth_notes', 'bar/nightclub'),
    pub: icon('food', 'pint_glass', 'beer'),
    ice_cream: icon('food', 'ice_cream_on_cone', 'ice_cream'),
    bakery: icon('food', 'croissant', 'bakery'),
    sweets: icon('food', 'hard_candy_in_wrapper', 'shop/confectionery', 'shop/chocolate'),

    // (A butcher, a music shop and a travel agency are plain shops.)
    shop: icon('shop', 'sprite:shop', 'shop', 'butcher', 'music'),
    supermarket: icon('shop', 'shopping_cart', 'grocery'),
    convenience: icon('shop', 'shopping_basket', 'shop/convenience', 'shop/kiosk', 'shop/newsagent'),
    marketplace: icon('shop', 'market_stall', 'grocery/marketplace'),
    mall: icon('shop', 'shopping_bag', 'shop/mall', 'grocery/department_store'),
    clothes: icon('shop', 'sprite:clothing_store', 'clothing_store', 'shop/shoes', 'shop/boutique', 'shop/accessories'),
    hairdresser: icon('shop', 'scissors_and_comb', 'hairdresser'),
    beauty: icon('shop', 'hair_dryer', 'shop/beauty', 'shop/cosmetics', 'shop/perfumery', 'shop/massage'),
    jewelry: icon('shop', 'ring_with_jewel', 'shop/jewelry', 'shop/watches'),
    optician: icon('shop', 'eyeglasses', 'shop/optician'),
    // (The laptop fills its box, and looks larger than the other glyphs.)
    electronics: {scale: 0.85, ...icon('shop', 'laptop', 'shop/electronics', 'shop/mobile_phone', 'shop/computer', 'shop/hifi', 'shop/camera', 'shop/video_games')},
    furniture: icon('shop', 'couch', 'shop/furniture', 'shop/interior_decoration', 'shop/bed', 'shop/carpet'),
    hardware: icon('shop', 'wrench_and_hammer', 'shop/hardware', 'shop/doityourself', 'shop/paint', 'shop/garden_centre'),
    florist: icon('shop', 'flower_bouquet', 'shop/florist'),
    gifts: icon('shop', 'sprite:gift', 'shop/gift', 'shop/toys'),
    books: icon('shop', 'open_book', 'library/books'),
    alcohol: icon('shop', 'wine_bottle', 'alcohol_shop'),
    pets: icon('shop', 'dog_wearing_collar', 'shop/pet'),
    outdoor: icon('shop', 'person_walking_with_hiking_pole_wearing_backpack', 'shop/sports', 'shop/outdoor'),

    bank: icon('services', 'sprite:bank', 'bank'),
    atm: icon('services', 'atm_uppercase', 'atm'),
    post: icon('services', 'envelope', 'post'),
    // (A community centre too.)
    town_hall: icon('services', 'sprite:town_hall', 'town_hall', 'office/government'),
    courthouse: icon('services', 'balance_scales', 'town_hall/courthouse'),
    embassy: icon('services', 'sprite:embassy', 'office/diplomatic'),
    police: icon('services', 'badge_shield_with_star', 'police'),
    fire_station: icon('services', 'sprite:fire_station', 'fire_station'),
    prison: icon('services', 'sprite:prison', 'prison'),
    laundry: icon('services', 'sprite:laundry', 'laundry'),
    information: icon('services', 'sprite:information', 'information'),
    toilets: icon('services', 'person_standing_wearing_dress_beside_broadshouldered_person_standing', 'toilets'),

    // (A clinic is a doctor; only a hospital has the cross.)
    hospital: icon('health', 'sprite:hospital', 'hospital'),
    doctors: icon('health', 'stethoscope', 'doctors', 'hospital/clinic'),
    dentist: icon('health', 'sprite:dentist', 'dentist'),
    pharmacy: icon('health', 'mortar_and_pestle_with_greek_cross', 'pharmacy'),
    veterinary: icon('health', 'pawprint_with_greek_cross', 'veterinary'),

    school: icon('education', 'pencil_and_apple', 'school'),
    college: icon('education', 'sprite:college', 'college'),
    library: icon('education', 'open_book', 'library'),

    place_of_worship: icon('worship', 'place_of_worship_building', 'place_of_worship'),
    christian: icon('worship', 'latin_cross', 'place_of_worship/christian'),
    muslim: icon('worship', 'star_and_crescent', 'place_of_worship/muslim'),
    jewish: icon('worship', 'star_of_david', 'place_of_worship/jewish'),
    hindu: icon('worship', 'om', 'place_of_worship/hindu'),
    cemetery: icon('worship', 'sprite:cemetery', 'cemetery'),

    museum: icon('leisure', 'classical_building', 'museum'),
    gallery: icon('leisure', 'wall_hanging_with_mountains_and_sun', 'art_gallery'),
    artwork: icon('leisure', 'classical_statue', 'art_gallery/artwork'),
    theatre: icon('leisure', 'comedy_mask_and_tragedy_mask', 'theatre'),
    cinema: icon('leisure', 'sprite:cinema', 'cinema'),
    attraction: icon('leisure', 'star', 'attraction'),
    zoo: icon('leisure', 'giraffe', 'zoo'),
    aquarium: icon('leisure', 'angelfish', 'aquarium'),
    theme_park: icon('leisure', 'ferris_wheel', 'theme_park'),
    castle: icon('leisure', 'sprite:castle', 'castle'),
    monument: icon('leisure', 'obelisk_on_plinth', 'monument'),
    stadium: icon('leisure', 'trophy', 'stadium'),

    park: icon('outdoors', 'sprite:park', 'park'),
    garden: icon('outdoors', 'sprite:garden', 'garden'),
    playground: icon('outdoors', 'slide', 'playground'),
    dog_park: icon('outdoors', 'dog_wearing_collar', 'dog_park'),
    picnic_site: icon('outdoors', 'sprite:picnic_site', 'picnic_site', 'park/bbq'),
    viewpoint: icon('outdoors', 'binoculars', 'attraction/viewpoint'),
    campsite: icon('outdoors', 'a_frame_tent', 'campsite'),
    sports: icon('outdoors', 'person_running', 'pitch', 'sports_centre', ...SPORTS),
    golf: icon('outdoors', 'sprite:golf', 'golf'),
    swimming: icon('outdoors', 'person_swimming_in_water', 'swimming', 'swimming_pool', 'water_park', 'scuba_diving', 'diving', 'water_ski'),
    skiing: icon('outdoors', 'sprite:skiing', 'skiing', 'winter_sports', 'ice_rink', 'curling', 'ice_stock', 'skating', 'toboggan'),
    marina: icon('outdoors', 'sailboat', 'harbor'),

    lodging: icon('lodging', 'sprite:lodging', 'lodging'),

    rail: icon('transport', 'transit_vehicle_on_railway_track', 'railway'),
    metro: icon('transport', 'transit_vehicle_on_railway_track', 'railway/subway'),
    tram: icon('transport', 'sprite:railway_light', 'railway/tram_stop'),
    bus: icon('transport', 'sprite:bus', 'bus'),
    entrance: icon('transport', 'sprite:entrance', 'entrance'),
    ferry: icon('transport', 'ferryboat', 'ferry_terminal'),
    aerialway: icon('transport', 'sprite:aerialway', 'aerialway'),
    airport: icon('transport', 'plane_ascending'),
    parking: icon('transport', 'p', 'parking'),
    fuel: icon('transport', 'gasoline_pump', 'fuel'),
    charging: icon('transport', 'charging_station', 'fuel/charging_station'),
    bicycle: icon('transport', 'sprite:bicycle', 'bicycle'),
    bicycle_rental: icon('transport', 'sprite:bicycle_rental', 'bicycle_rental'),
    car: icon('transport', 'sprite:car', 'car'),
};

/** The icon of an image that a layer names, as the airport label names airport_11. */
export const NAMED = {airport_11: 'airport'};

/**
 * The POIs that get no label: by class, by subclass, and offices but those of an embassy and of a government.
 * (Drinking water and shelters have no icon of their own, and none of a broader kind.)
 */
export const HIDDEN = {
    classes: ['brownfield', 'basin', 'enclosure', 'gaming', 'chess', 'billiards', 'escape_game', 'table_soccer', 'telephone',
        'waste_basket', 'recycling', 'hackerspace', 'drinking_water', 'shelter'],
    subclasses: ['post_box', 'parcel_locker', 'dormitory', 'nursing_home'],
    offices: ['diplomatic', 'government'],
};

/** The icons of the peaks (plain glyphs in the color of their label), by the class of the peak. */
export const PEAKS = {peak: 'sprite:triangle', volcano: 'cindercone_volcano_erupting', saddle: 'custom:mountain_pass'};
