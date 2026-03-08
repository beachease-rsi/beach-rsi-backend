/**
 * Activity × Experience Level Compatibility Matrix
 *
 * For each activity, defines weather-based thresholds per experience level.
 * Each entry has:
 *   - windSpeed: { ideal, caution, danger } in km/h
 *   - visibility: { min } in meters (below this → danger)
 *   - uvi: { caution, danger }
 *   - humidity: { danger } in %
 *   - tideType: { allowed: [] } — which tide types are safe
 *   - notes: extra context for the alert message
 *
 * Experience levels: "learner" | "intermediate" | "pro"
 */

const ACTIVITY_MATRIX = {

    surfing: {
        learner: {
            windSpeed: { ideal: [5, 15], caution: [15, 25], danger: 25 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 6000 },
            tideType: { allowed: ["calm"] },
            notes: "Beginners should only surf in calm, supervised conditions.",
        },
        intermediate: {
            windSpeed: { ideal: [15, 30], caution: [30, 45], danger: 45 },
            uvi: { caution: 8, danger: 11 },
            visibility: { min: 4000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Moderate wind and moderate tides are manageable for intermediate surfers.",
        },
        pro: {
            windSpeed: { ideal: [30, 50], caution: [50, 70], danger: 70 },
            uvi: { caution: 9, danger: 12 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Strong winds and high tides can be ideal for experienced surfers.",
        },
    },

    swimming: {
        learner: {
            windSpeed: { ideal: [0, 10], caution: [10, 20], danger: 20 },
            uvi: { caution: 6, danger: 9 },
            visibility: { min: 7000 },
            tideType: { allowed: ["calm"] },
            notes: "Learners must only swim in very calm, shallow waters under supervision.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 20], caution: [20, 35], danger: 35 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 5000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Avoid strong currents and swim parallel to shore if rip currents exist.",
        },
        pro: {
            windSpeed: { ideal: [0, 30], caution: [30, 50], danger: 50 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 3000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Experienced swimmers can handle moderate to strong conditions.",
        },
    },

    snorkeling: {
        learner: {
            windSpeed: { ideal: [0, 10], caution: [10, 18], danger: 18 },
            uvi: { caution: 6, danger: 9 },
            visibility: { min: 8000 },
            tideType: { allowed: ["calm"] },
            notes: "High visibility is critical for learner snorkelers. Avoid choppy water.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 15], caution: [15, 28], danger: 28 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 6000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Carry a surface marker buoy and dive with a buddy.",
        },
        pro: {
            windSpeed: { ideal: [0, 20], caution: [20, 35], danger: 35 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 4000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Even pros should abort in very low visibility.",
        },
    },

    "scuba-diving": {
        learner: {
            windSpeed: { ideal: [0, 10], caution: [10, 20], danger: 20 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 8000 },
            tideType: { allowed: ["calm"] },
            notes: "Learners must dive with a certified instructor only. No diving alone.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 20], caution: [20, 35], danger: 35 },
            uvi: { caution: 8, danger: 11 },
            visibility: { min: 6000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Always check air tank pressure and dive with a buddy.",
        },
        pro: {
            windSpeed: { ideal: [0, 30], caution: [30, 50], danger: 50 },
            uvi: { caution: 9, danger: 12 },
            visibility: { min: 4000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Technical divers should carry emergency equipment in strong conditions.",
        },
    },

    kayaking: {
        learner: {
            windSpeed: { ideal: [0, 10], caution: [10, 20], danger: 20 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 6000 },
            tideType: { allowed: ["calm"] },
            notes: "Stay within 100m of shore. Wear a life jacket at all times.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 20], caution: [20, 35], danger: 35 },
            uvi: { caution: 8, danger: 11 },
            visibility: { min: 4000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Know your paddle stroke recovery and self-rescue techniques.",
        },
        pro: {
            windSpeed: { ideal: [10, 35], caution: [35, 55], danger: 55 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Pros can navigate in chop but should monitor tide direction.",
        },
    },

    parasailing: {
        learner: {
            windSpeed: { ideal: [15, 25], caution: [25, 35], danger: 35 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 7000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Only under certified operator supervision. Minimum weight requirements apply.",
        },
        intermediate: {
            windSpeed: { ideal: [20, 35], caution: [35, 45], danger: 45 },
            uvi: { caution: 8, danger: 11 },
            visibility: { min: 5000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Avoid parasailing during approach of sea storms.",
        },
        pro: {
            windSpeed: { ideal: [25, 45], caution: [45, 60], danger: 60 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 3000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Pros can handle strong gusts but must monitor weather windows closely.",
        },
    },

    "jet-skiing": {
        learner: {
            windSpeed: { ideal: [0, 15], caution: [15, 25], danger: 25 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 7000 },
            tideType: { allowed: ["calm"] },
            notes: "Learners must stay in designated jet-ski zones. Life jacket required.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 40 },
            uvi: { caution: 8, danger: 11 },
            visibility: { min: 5000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Watch for other water users. Maintain safe distance.",
        },
        pro: {
            windSpeed: { ideal: [0, 40], caution: [40, 55], danger: 55 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 3000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "High-speed maneuvers require clear water and good visibility.",
        },
    },

    "water-sports": {
        learner: {
            windSpeed: { ideal: [0, 15], caution: [15, 25], danger: 25 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 6000 },
            tideType: { allowed: ["calm"] },
            notes: "General water sports for beginners require calm conditions.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 40 },
            uvi: { caution: 8, danger: 11 },
            visibility: { min: 4000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Follow operator guidelines for each specific water sport.",
        },
        pro: {
            windSpeed: { ideal: [10, 40], caution: [40, 55], danger: 55 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Pros can handle more challenging conditions in most water sports.",
        },
    },

    sunbathing: {
        learner: {
            windSpeed: { ideal: [5, 20], caution: [20, 35], danger: 40 },
            uvi: { caution: 6, danger: 8 },
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Apply SPF 50+ sunscreen. Seek shade between 11 AM – 3 PM.",
        },
        intermediate: {
            windSpeed: { ideal: [5, 25], caution: [25, 40], danger: 45 },
            uvi: { caution: 7, danger: 9 },
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Sunbathing is low risk. UV is the main concern.",
        },
        pro: {
            windSpeed: { ideal: [5, 30], caution: [30, 45], danger: 50 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Even experienced sun-seekers risk UV damage without protection.",
        },
    },

    walking: {
        learner: {
            windSpeed: { ideal: [0, 20], caution: [20, 35], danger: 45 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Avoid walking on slippery rocks or near water's edge during high tide.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 50 },
            uvi: { caution: 8, danger: 11 },
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Comfortable beach walking activity with minimal risk.",
        },
        pro: {
            windSpeed: { ideal: [0, 30], caution: [30, 50], danger: 55 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 500 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Most conditions suitable for a beach walk.",
        },
    },

    yoga: {
        learner: {
            windSpeed: { ideal: [0, 15], caution: [15, 25], danger: 30 },
            uvi: { caution: 6, danger: 9 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Early morning (6–9 AM) yoga is ideal to avoid high UV and heat.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 20], caution: [20, 30], danger: 38 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Moderate conditions won't disrupt most yoga practices.",
        },
        pro: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 45 },
            uvi: { caution: 8, danger: 11 },
            visibility: { min: 500 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Experienced practitioners can adapt to most weather.",
        },
    },

    trekking: {
        learner: {
            windSpeed: { ideal: [0, 20], caution: [20, 35], danger: 40 },
            uvi: { caution: 7, danger: 9 },
            visibility: { min: 4000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Coastal treks require good footwear and tide awareness.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 50 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Carry water and check local tide schedule before treks.",
        },
        pro: {
            windSpeed: { ideal: [0, 35], caution: [35, 50], danger: 60 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Experienced trekkers can handle challenging coastal terrain.",
        },
    },

    photography: {
        learner: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 50 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 5000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Best light: golden hour (sunrise/sunset). Protect equipment from salt spray.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 30], caution: [30, 45], danger: 55 },
            uvi: { caution: 10, danger: 12 },
            visibility: { min: 3000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Photography conditions are mostly dependent on light, not weather.",
        },
        pro: {
            windSpeed: { ideal: [0, 40], caution: [40, 55], danger: 60 },
            uvi: { caution: 11, danger: 13 },
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Even stormy skies can be great for dramatic photography.",
        },
    },

    cycling: {
        learner: {
            windSpeed: { ideal: [0, 20], caution: [20, 30], danger: 35 },
            uvi: { caution: 7, danger: 9 },
            visibility: { min: 5000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Stick to paved coastal paths. Avoid wet or sandy roads.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 45 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 3000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Watch for crosswinds on elevated coastal roads.",
        },
        pro: {
            windSpeed: { ideal: [0, 35], caution: [35, 50], danger: 55 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Headwinds can be taxing; plan routes accordingly.",
        },
    },

    "dolphin-watching": {
        learner: {
            windSpeed: { ideal: [0, 15], caution: [15, 25], danger: 30 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 6000 },
            tideType: { allowed: ["calm"] },
            notes: "Best done early morning in flat calm seas from a licensed boat.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 20], caution: [20, 30], danger: 35 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 5000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Lower wind = higher chance of dolphin sightings near surface.",
        },
        pro: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 45 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 4000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Experienced marine enthusiasts can spot dolphins even in choppy seas.",
        },
    },

    camping: {
        learner: {
            windSpeed: { ideal: [0, 20], caution: [20, 35], danger: 45 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm"] },
            notes: "Camp above the high-tide line. Check tide schedule before pitching tent.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 50 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Use windproof tent stakes in moderate wind conditions.",
        },
        pro: {
            windSpeed: { ideal: [0, 35], caution: [35, 50], danger: 60 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 500 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Experienced campers can handle strong winds with proper gear.",
        },
    },

    fishing: {
        learner: {
            windSpeed: { ideal: [0, 15], caution: [15, 25], danger: 30 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 4000 },
            tideType: { allowed: ["calm"] },
            notes: "Shore fishing only for beginners. Do not fish from rocks during high tide.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 25], caution: [25, 35], danger: 40 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 3000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Be aware of incoming tides if fishing from sandbars or rocky outcrops.",
        },
        pro: {
            windSpeed: { ideal: [5, 30], caution: [30, 45], danger: 55 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Experienced anglers often prefer incoming tide for better catches.",
        },
    },

    "horse-riding": {
        learner: {
            windSpeed: { ideal: [0, 20], caution: [20, 30], danger: 38 },
            uvi: { caution: 7, danger: 9 },
            visibility: { min: 4000 },
            tideType: { allowed: ["calm"] },
            notes: "Ride only on dry, flat sand. Avoid riding near water's edge.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 25], caution: [25, 35], danger: 42 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 3000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Keep horses calm and avoid sudden loud noises near the surf.",
        },
        pro: {
            windSpeed: { ideal: [0, 30], caution: [30, 45], danger: 50 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Experienced riders and horses can handle moderate conditions.",
        },
    },

    "street-food": {
        learner: {
            windSpeed: { ideal: [0, 30], caution: [30, 50], danger: 60 },
            uvi: { caution: 9, danger: 12 },
            visibility: { min: 500 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Stay hydrated and avoid raw seafood during very hot (>35°C) weather.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 35], caution: [35, 50], danger: 65 },
            uvi: { caution: 10, danger: 12 },
            visibility: { min: 300 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Food safety is minimal weather-dependent.",
        },
        pro: {
            windSpeed: { ideal: [0, 40], caution: [40, 55], danger: 70 },
            uvi: { caution: 11, danger: 13 },
            visibility: { min: 200 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Street food lovers can enjoy in almost all conditions.",
        },
    },

    nightlife: {
        learner: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 50 },
            uvi: { caution: 11, danger: 13 }, // Night — UV not a concern
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Nighttime beach safety: stay in lit areas and avoid going near water.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 30], caution: [30, 45], danger: 55 },
            uvi: { caution: 11, danger: 13 },
            visibility: { min: 500 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Be aware of tide levels if participating in beach events.",
        },
        pro: {
            windSpeed: { ideal: [0, 35], caution: [35, 50], danger: 60 },
            uvi: { caution: 11, danger: 13 },
            visibility: { min: 200 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Most nightlife conditions are comfortable year-round in India.",
        },
    },

    ayurveda: {
        learner: {
            windSpeed: { ideal: [0, 15], caution: [15, 25], danger: 35 },
            uvi: { caution: 6, danger: 9 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm"] },
            notes: "Sessions typically indoors. Outdoor treatments need mild wind and low UV.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 20], caution: [20, 30], danger: 40 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Ayurvedic treatments generally unaffected by weather.",
        },
        pro: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 50 },
            uvi: { caution: 8, danger: 11 },
            visibility: { min: 500 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Experienced wellness seekers can adapt sessions to conditions.",
        },
    },

    "sand-art": {
        learner: {
            windSpeed: { ideal: [0, 15], caution: [15, 22], danger: 30 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 3000 },
            tideType: { allowed: ["calm"] },
            notes: "High wind destroys sand sculptures. Work during low tide on flat sand.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 18], caution: [18, 28], danger: 35 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Intermediate artists can work in slightly breezy conditions.",
        },
        pro: {
            windSpeed: { ideal: [0, 20], caution: [20, 32], danger: 38 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Professional sand sculptors can compensate for light breezes.",
        },
    },

    "shell-collecting": {
        learner: {
            windSpeed: { ideal: [0, 20], caution: [20, 35], danger: 45 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 3000 },
            tideType: { allowed: ["calm"] },
            notes: "Best done during low tide. Avoid rocky areas during high swell.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 25], caution: [25, 40], danger: 48 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Wear water shoes to protect feet on rocky shell beds.",
        },
        pro: {
            windSpeed: { ideal: [0, 30], caution: [30, 45], danger: 55 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 1000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Experienced shell collectors know exactly when and where to look.",
        },
    },

    "cliff-walking": {
        learner: {
            windSpeed: { ideal: [0, 15], caution: [15, 25], danger: 30 },
            uvi: { caution: 7, danger: 10 },
            visibility: { min: 6000 },
            tideType: { allowed: ["calm"] },
            notes: "Critical: never walk near cliff edges in wind or wet conditions. Wear grip shoes.",
        },
        intermediate: {
            windSpeed: { ideal: [0, 20], caution: [20, 30], danger: 35 },
            uvi: { caution: 8, danger: 10 },
            visibility: { min: 4000 },
            tideType: { allowed: ["calm", "moderate"] },
            notes: "Check weather forecast before cliff walks — conditions change quickly.",
        },
        pro: {
            windSpeed: { ideal: [0, 25], caution: [25, 38], danger: 45 },
            uvi: { caution: 9, danger: 11 },
            visibility: { min: 2000 },
            tideType: { allowed: ["calm", "moderate", "strong"] },
            notes: "Experienced cliff walkers know route-specific hazards. Stay on marked paths.",
        },
    },

};

/**
 * Get activity matrix config for a given activity and level
 * @param {string} activity
 * @param {string} level - "learner" | "intermediate" | "pro"
 * @returns {Object|null}
 */
const getActivityConfig = (activity, level) => {
    const actConfig = ACTIVITY_MATRIX[activity];
    if (!actConfig) return null;
    return actConfig[level] || null;
};

/**
 * All supported activities
 */
const ALL_ACTIVITIES = Object.keys(ACTIVITY_MATRIX);

/**
 * All experience levels
 */
const EXPERIENCE_LEVELS = ["learner", "intermediate", "pro"];

/**
 * Human-readable descriptions for the questionnaire
 */
const ACTIVITY_DESCRIPTIONS = {
    "surfing": "Riding ocean waves on a surfboard",
    "swimming": "Recreational or fitness swimming in the sea",
    "snorkeling": "Surface swimming with mask and snorkel to view marine life",
    "scuba-diving": "Underwater diving with breathing apparatus",
    "kayaking": "Paddling a small boat on the water",
    "parasailing": "Being towed by a boat while attached to a parachute",
    "jet-skiing": "High-speed personal watercraft riding",
    "water-sports": "General water-based adventure activities",
    "sunbathing": "Relaxing on the beach to get a tan",
    "walking": "Leisurely stroll along the shoreline",
    "yoga": "Practicing yoga on the beach",
    "trekking": "Hiking along coastal cliffs or trails",
    "photography": "Capturing landscapes, waves, and wildlife",
    "cycling": "Riding a bicycle along coastal roads or paths",
    "dolphin-watching": "Spotting dolphins from the shore or a boat",
    "camping": "Overnight stay on or near the beach",
    "fishing": "Shore, rock, or boat fishing",
    "horse-riding": "Guided horseback riding along the beach",
    "street-food": "Enjoying local beach food stalls",
    "nightlife": "Beach parties, bonfires, and evening entertainment",
    "ayurveda": "Coastal wellness and traditional healing treatments",
    "sand-art": "Creating sculptures and art from beach sand",
    "shell-collecting": "Collecting shells and marine specimens",
    "cliff-walking": "Walking along coastal cliff paths",
};

const EXPERIENCE_DESCRIPTIONS = {
    "learner": "Beginner — little or no prior experience. Needs supervision or guidance.",
    "intermediate": "Some experience — comfortable with the activity in normal conditions.",
    "pro": "Expert — extensive experience, able to handle challenging conditions safely.",
};

module.exports = {
    ACTIVITY_MATRIX,
    getActivityConfig,
    ALL_ACTIVITIES,
    EXPERIENCE_LEVELS,
    ACTIVITY_DESCRIPTIONS,
    EXPERIENCE_DESCRIPTIONS,
};
