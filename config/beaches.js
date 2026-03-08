/**
 * Indian Beach Database — Enhanced with Blue Flag Certification & Activities
 * Curated list of popular Indian beaches with coordinates, metadata,
 * Blue Flag status, and supported recreational activities.
 */

const BEACHES = [
    // GOA
    {
        id: "calangute",
        name: "Calangute Beach",
        city: "goa",
        state: "Goa",
        lat: 15.5449,
        lon: 73.7553,
        description: "Queen of Beaches — Goa's most popular beach with golden sands and vibrant nightlife",
        blueFlagCertified: false,
        activities: ["swimming", "sunbathing", "water-sports", "parasailing", "jet-skiing"],
    },
    {
        id: "baga",
        name: "Baga Beach",
        city: "goa",
        state: "Goa",
        lat: 15.5551,
        lon: 73.7513,
        description: "Famous for water sports, nightlife, and shacks along the shoreline",
        blueFlagCertified: false,
        activities: ["swimming", "sunbathing", "water-sports", "parasailing", "nightlife"],
    },
    {
        id: "palolem",
        name: "Palolem Beach",
        city: "goa",
        state: "Goa",
        lat: 15.0100,
        lon: 74.0232,
        description: "Crescent-shaped beach known for calm waters and scenic beauty",
        blueFlagCertified: false,
        activities: ["swimming", "sunbathing", "kayaking", "dolphin-watching", "yoga"],
    },

    // MUMBAI
    {
        id: "juhu",
        name: "Juhu Beach",
        city: "mumbai",
        state: "Maharashtra",
        lat: 19.0988,
        lon: 72.8267,
        description: "Iconic Mumbai beach known for street food and Bollywood celebrity sightings",
        blueFlagCertified: false,
        activities: ["sunbathing", "horse-riding", "street-food", "photography"],
    },
    {
        id: "marine-drive",
        name: "Marine Drive Beach",
        city: "mumbai",
        state: "Maharashtra",
        lat: 18.9432,
        lon: 72.8235,
        description: "The Queen's Necklace — 3.6km arc-shaped boulevard facing the Arabian Sea",
        blueFlagCertified: false,
        activities: ["walking", "photography", "sunbathing"],
    },

    // CHENNAI
    {
        id: "marina",
        name: "Marina Beach",
        city: "chennai",
        state: "Tamil Nadu",
        lat: 13.0499,
        lon: 80.2824,
        description: "India's longest urban beach at 13km — second longest in the world",
        blueFlagCertified: false,
        activities: ["walking", "horse-riding", "photography", "street-food"],
    },

    // PURI
    {
        id: "puri",
        name: "Puri Beach (Golden Beach)",
        city: "puri",
        state: "Odisha",
        lat: 19.7983,
        lon: 85.8249,
        description: "Sacred beach town, home of Lord Jagannath Temple and annual Rath Yatra",
        blueFlagCertified: true,
        activities: ["swimming", "sunbathing", "sand-art", "surfing", "photography"],
    },

    // VIZAG (VISAKHAPATNAM)
    {
        id: "rushikonda",
        name: "Rushikonda Beach",
        city: "vizag",
        state: "Andhra Pradesh",
        lat: 17.7833,
        lon: 83.3833,
        description: "Golden sands beach known for water sports and scenic hill backdrop",
        blueFlagCertified: true,
        activities: ["swimming", "surfing", "water-sports", "scuba-diving", "sunbathing"],
    },
    {
        id: "rkbeach",
        name: "RK Beach",
        city: "vizag",
        state: "Andhra Pradesh",
        lat: 17.7147,
        lon: 83.3260,
        description: "Popular city beach along Vizag's coastal road with submarine museum nearby",
        blueFlagCertified: false,
        activities: ["walking", "photography", "sunbathing", "street-food"],
    },

    // KERALA
    {
        id: "kovalam",
        name: "Kovalam Beach",
        city: "kovalam",
        state: "Kerala",
        lat: 8.3988,
        lon: 76.9784,
        description: "Crescent-shaped beach with a lighthouse, popular among international tourists",
        blueFlagCertified: false,
        activities: ["swimming", "sunbathing", "surfing", "ayurveda", "photography"],
    },
    {
        id: "varkala",
        name: "Varkala Beach",
        city: "varkala",
        state: "Kerala",
        lat: 8.7333,
        lon: 76.7167,
        description: "Dramatic cliff-side beach with mineral water springs and ancient temple",
        blueFlagCertified: false,
        activities: ["swimming", "sunbathing", "cliff-walking", "yoga", "surfing"],
    },

    // KARNATAKA
    {
        id: "gokarna",
        name: "Om Beach",
        city: "gokarna",
        state: "Karnataka",
        lat: 14.5167,
        lon: 74.3000,
        description: "Om-shaped beach surrounded by lush green hills — a backpacker's paradise",
        blueFlagCertified: false,
        activities: ["swimming", "trekking", "sunbathing", "camping", "kayaking"],
    },
    {
        id: "kasarkod",
        name: "Kasarkod Beach",
        city: "kasarkod",
        state: "Karnataka",
        lat: 14.5458,
        lon: 74.4361,
        description: "Serene Blue Flag beach in Karnataka known for cleanliness and safety",
        blueFlagCertified: true,
        activities: ["swimming", "sunbathing", "walking", "photography"],
    },

    // ANDAMAN
    {
        id: "radhanagar",
        name: "Radhanagar Beach",
        city: "andaman",
        state: "Andaman & Nicobar Islands",
        lat: 11.9833,
        lon: 92.9500,
        description: "Asia's best beach — pristine white sand and turquoise waters on Havelock Island",
        blueFlagCertified: true,
        activities: ["swimming", "sunbathing", "snorkeling", "scuba-diving", "kayaking"],
    },

    // PONDICHERRY
    {
        id: "promenade",
        name: "Promenade Beach",
        city: "pondicherry",
        state: "Puducherry",
        lat: 11.9333,
        lon: 79.8358,
        description: "French colonial charm with a 1.5km rock beach along the Bay of Bengal",
        blueFlagCertified: false,
        activities: ["walking", "photography", "sunbathing", "cycling"],
    },
    {
        id: "eden",
        name: "Eden Beach",
        city: "pondicherry",
        state: "Puducherry",
        lat: 11.9089,
        lon: 79.8381,
        description: "Clean and serene Blue Flag beach in Puducherry with golden sands",
        blueFlagCertified: true,
        activities: ["swimming", "sunbathing", "walking", "photography"],
    },

    // DAMAN
    {
        id: "devka",
        name: "Devka Beach",
        city: "daman",
        state: "Daman & Diu",
        lat: 20.4208,
        lon: 72.8434,
        description: "Quiet beach with an amusement park and casuarina-lined shores",
        blueFlagCertified: false,
        activities: ["walking", "sunbathing", "photography"],
    },
    {
        id: "ghogla",
        name: "Ghogla Beach",
        city: "diu",
        state: "Daman & Diu",
        lat: 20.7217,
        lon: 70.9892,
        description: "India's first Blue Flag beach — clean white sands and shallow waters",
        blueFlagCertified: true,
        activities: ["swimming", "sunbathing", "water-sports", "cycling"],
    },

    // LAKSHADWEEP
    {
        id: "agatti",
        name: "Agatti Beach",
        city: "lakshadweep",
        state: "Lakshadweep",
        lat: 10.8567,
        lon: 72.1939,
        description: "Pristine coral island beach with crystal clear lagoon waters",
        blueFlagCertified: false,
        activities: ["swimming", "snorkeling", "scuba-diving", "kayaking", "sunbathing"],
    },

    // SHIVRAJPUR (GUJARAT)
    {
        id: "shivrajpur",
        name: "Shivrajpur Beach",
        city: "shivrajpur",
        state: "Gujarat",
        lat: 22.3871,
        lon: 69.0714,
        description: "Blue Flag certified beach near Dwarka with clear waters and coral reefs",
        blueFlagCertified: true,
        activities: ["swimming", "sunbathing", "snorkeling", "photography"],
    },

    // CHANDIPUR (ODISHA)
    {
        id: "chandipur",
        name: "Chandipur Beach",
        city: "chandipur",
        state: "Odisha",
        lat: 21.4667,
        lon: 87.0333,
        description: "The disappearing sea — ocean retreats up to 5km during low tide",
        blueFlagCertified: false,
        activities: ["walking", "photography", "shell-collecting", "sunbathing"],
    },
];

/**
 * Unique list of all available activities across all beaches
 */
const ALL_ACTIVITIES = [...new Set(BEACHES.flatMap((b) => b.activities))].sort();

/**
 * Unique list of all states
 */
const ALL_STATES = [...new Set(BEACHES.map((b) => b.state))].sort();

/**
 * Find a beach by city name (case-insensitive)
 * Returns the first matching beach for the city
 */
const findBeachByCity = (city) => {
    const normalized = city.toLowerCase().trim();
    return BEACHES.find((b) => b.city === normalized);
};

/**
 * Find all beaches in a given city
 */
const findAllBeachesByCity = (city) => {
    const normalized = city.toLowerCase().trim();
    return BEACHES.filter((b) => b.city === normalized);
};

/**
 * Filter beaches by criteria
 * @param {Object} filters - { state, activity, blueFlag }
 */
const filterBeaches = (filters = {}) => {
    let results = [...BEACHES];

    if (filters.state) {
        const state = filters.state.toLowerCase().trim();
        results = results.filter((b) => b.state.toLowerCase() === state);
    }

    if (filters.activity) {
        const activity = filters.activity.toLowerCase().trim();
        results = results.filter((b) => b.activities.includes(activity));
    }

    if (filters.blueFlag !== undefined) {
        const isBlueFlag = filters.blueFlag === "true" || filters.blueFlag === true;
        results = results.filter((b) => b.blueFlagCertified === isBlueFlag);
    }

    return results;
};

module.exports = {
    BEACHES,
    ALL_ACTIVITIES,
    ALL_STATES,
    findBeachByCity,
    findAllBeachesByCity,
    filterBeaches,
};
