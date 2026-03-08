/**
 * Recommendation Service
 *
 * Core engine for the personalized beach recommender system.
 *
 * Given:  user location (lat, lon), activities[], experienceLevel
 * Returns: all beaches sorted by recommendation score, each with:
 *   - distance from user
 *   - RSI score
 *   - per-activity suitability (Ideal / Caution / Danger)
 *   - experience-aware safety alerts
 *   - a plain-English recommendation reason
 */

const { getCachedWeather } = require("./weatherCacheService");
const { calculateRSI } = require("./rsiCalculator");
const { generateActivityAlerts } = require("./alertService");
const { getActivityConfig } = require("../config/activityMatrix");

// ==================== Haversine Distance ====================

/**
 * Calculate distance between two lat/lon points in km
 */
const haversineKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth radius in km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(1));
};

const toRad = (deg) => (deg * Math.PI) / 180;

// ==================== Activity Suitability Scorer ====================

/**
 * Score how suitable the current weather is for an activity at a given experience level
 *
 * @param {string} activity
 * @param {string} level - "learner" | "intermediate" | "pro"
 * @param {Object} weather - normalized weather data
 * @param {string} tideType - beach's typical tide type
 * @returns {{ score: number, label: string, reason: string, level: string }}
 */
const scoreActivitySuitability = (activity, level, weather, tideType = "moderate") => {
    const config = getActivityConfig(activity, level);

    // Activity not in matrix — neutral score
    if (!config) {
        return {
            score: 60,
            label: "Moderate",
            labelColor: "yellow",
            reason: `No specific thresholds for ${activity}. General conditions apply.`,
            alertLevel: "INFO",
        };
    }

    let score = 100;
    const issues = [];

    // ---- Wind Speed Check ----
    const wind = weather.windSpeed;
    const { windSpeed } = config;
    if (windSpeed) {
        if (wind >= windSpeed.danger) {
            score = Math.min(score, 15);
            issues.push(`wind (${wind.toFixed(1)} km/h) is DANGEROUS for ${level} ${activity} — limit: ${windSpeed.danger} km/h`);
        } else if (wind >= (windSpeed.caution?.[0] ?? windSpeed.danger * 0.6)) {
            score = Math.min(score, 50);
            issues.push(`wind (${wind.toFixed(1)} km/h) requires caution for ${level} ${activity}`);
        } else if (Array.isArray(windSpeed.ideal)) {
            // Outside ideal range but below caution
            if (wind < windSpeed.ideal[0] || wind > windSpeed.ideal[1]) {
                score = Math.min(score, 80);
                issues.push(`wind (${wind.toFixed(1)} km/h) is outside ideal range [${windSpeed.ideal[0]}–${windSpeed.ideal[1]} km/h]`);
            }
        }
    }

    // ---- UV Index Check ----
    const uvi = weather.uvi || 0;
    if (config.uvi) {
        if (uvi >= config.uvi.danger) {
            score = Math.min(score, 20);
            issues.push(`UV index (${uvi}) is DANGEROUSLY HIGH — wear SPF 50+ and avoid midday sun`);
        } else if (uvi >= config.uvi.caution) {
            score = Math.min(score, 60);
            issues.push(`UV index (${uvi}) is elevated — apply sunscreen and limit exposure`);
        }
    }

    // ---- Visibility Check ----
    const vis = weather.visibility || 10000;
    if (config.visibility?.min && vis < config.visibility.min) {
        score = Math.min(score, 35);
        issues.push(`visibility (${(vis / 1000).toFixed(1)} km) is below safe minimum (${(config.visibility.min / 1000).toFixed(1)} km) for ${level} ${activity}`);
    }

    // ---- Tide Type Check ----
    if (config.tideType?.allowed && !config.tideType.allowed.includes(tideType)) {
        score = Math.min(score, 30);
        issues.push(`this beach has ${tideType} tides — ${level} ${activity} requires ${config.tideType.allowed.join(" or ")} conditions`);
    }

    // ---- Determine Label ----
    let label, labelColor, alertLevel;
    if (score >= 80) {
        label = "Ideal";
        labelColor = "green";
        alertLevel = "SAFE";
    } else if (score >= 55) {
        label = "Moderate";
        labelColor = "yellow";
        alertLevel = "CAUTION";
    } else if (score >= 30) {
        label = "Caution";
        labelColor = "orange";
        alertLevel = "WARNING";
    } else {
        label = "Danger";
        labelColor = "red";
        alertLevel = "DANGER";
    }

    // ---- Reason string ----
    const reason = issues.length > 0
        ? issues.map((i) => `• ${i}`).join("\n")
        : `Conditions are ${label.toLowerCase()} for ${level} ${activity}.`;

    return { score, label, labelColor, reason, alertLevel };
};

// ==================== Final Recommendation Score ====================

/**
 * Combined score: 50% RSI (general safety) + 50% activity suitability
 */
const computeRecommendationScore = (rsiScore, activityScore) => {
    return Math.round(0.5 * rsiScore + 0.5 * activityScore);
};

// ==================== Main Recommender ====================

/**
 * Get ranked beach recommendations for a user
 *
 * @param {Object} params
 * @param {number}   params.lat              — user latitude
 * @param {number}   params.lon              — user longitude
 * @param {Array}    params.activities       — e.g., ["surfing", "swimming"]
 * @param {string}   params.experienceLevel  — "learner" | "intermediate" | "pro"
 * @param {Array}    params.beaches          — full beach list from DB
 * @returns {Array}  ranked recommendations
 */
const getRecommendations = async ({ lat, lon, activities, experienceLevel, beaches }) => {
    // 1. Calculate distance for every beach
    const withDistance = beaches.map((beach) => ({
        ...beach.toObject?.() || beach,
        distanceKm: haversineKm(lat, lon, beach.lat, beach.lon),
    }));

    // 2. Fetch weather + score in parallel (batched to avoid hammering API)
    const BATCH_SIZE = 10;
    const results = [];

    for (let i = 0; i < withDistance.length; i += BATCH_SIZE) {
        const batch = withDistance.slice(i, i + BATCH_SIZE);
        const batchResults = await Promise.all(
            batch.map(async (beach) => {
                try {
                    const weather = await getCachedWeather(beach);
                    const rsi = calculateRSI(weather);

                    // Score per activity
                    const activityScores = {};
                    for (const activity of activities) {
                        activityScores[activity] = scoreActivitySuitability(
                            activity,
                            experienceLevel,
                            weather,
                            beach.tideType || "moderate"
                        );
                    }

                    // Average activity score across all chosen activities
                    const avgActivityScore = activities.length > 0
                        ? Math.round(
                            activities.reduce((sum, a) => sum + activityScores[a].score, 0) / activities.length
                        )
                        : rsi.rsiScore;

                    const recommendationScore = computeRecommendationScore(rsi.rsiScore, avgActivityScore);

                    // Experience-aware alerts
                    const alerts = generateActivityAlerts(weather, rsi, activities, experienceLevel);

                    // Worst activity label
                    const worstActivity = activities.reduce((worst, a) => {
                        return activityScores[a].score < (activityScores[worst]?.score ?? 101) ? a : worst;
                    }, activities[0]);
                    const overallActivityLabel = worstActivity ? activityScores[worstActivity]?.label : "Ideal";

                    return {
                        beach: {
                            id: beach._id || beach.id,
                            name: beach.name,
                            city: beach.city,
                            state: beach.state,
                            lat: beach.lat,
                            lon: beach.lon,
                            description: beach.description,
                            blueFlagCertified: beach.blueFlagCertified,
                            tideType: beach.tideType,
                            availableActivities: beach.activities,
                        },
                        distanceKm: beach.distanceKm,
                        rsi: {
                            score: rsi.rsiScore,
                            classification: rsi.classification,
                            color: rsi.color,
                            emoji: rsi.emoji,
                        },
                        activitySuitability: activityScores,
                        overallActivityLabel,
                        recommendationScore,
                        alerts,
                        weather: {
                            temperature: `${weather.temp}°C`,
                            windSpeed: `${weather.windSpeed?.toFixed(1)} km/h`,
                            uvIndex: weather.uvi,
                            humidity: `${weather.humidity}%`,
                            visibility: `${((weather.visibility || 10000) / 1000).toFixed(1)} km`,
                            description: weather.description,
                            dataSource: weather.source,
                            fromCache: weather.fromCache,
                        },
                    };
                } catch (err) {
                    return {
                        beach: {
                            id: beach._id || beach.id,
                            name: beach.name,
                            city: beach.city,
                        },
                        distanceKm: beach.distanceKm,
                        error: `Could not fetch weather: ${err.message}`,
                    };
                }
            })
        );
        results.push(...batchResults);
    }

    // 3. Separate successful and errored
    const successful = results.filter((r) => !r.error);
    const errored = results.filter((r) => r.error);

    // 4. Sort by recommendationScore DESC, distance ASC as tiebreaker
    successful.sort((a, b) => {
        if (b.recommendationScore !== a.recommendationScore) {
            return b.recommendationScore - a.recommendationScore;
        }
        return a.distanceKm - b.distanceKm;
    });

    // 5. Assign ranks and mark top pick
    successful.forEach((item, index) => {
        item.rank = index + 1;
        item.topPick = index === 0;
    });

    return { recommendations: successful, errors: errored };
};

/**
 * Sort beaches by distance only (no weather fetch)
 * Used for /api/beach/nearby — fast response
 */
const sortByDistance = (beaches, lat, lon) => {
    return beaches
        .map((beach) => ({
            id: beach._id || beach.id,
            name: beach.name,
            city: beach.city,
            state: beach.state,
            lat: beach.lat,
            lon: beach.lon,
            description: beach.description,
            blueFlagCertified: beach.blueFlagCertified,
            tideType: beach.tideType,
            activities: beach.activities,
            distanceKm: haversineKm(lat, lon, beach.lat, beach.lon),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm);
};

module.exports = {
    getRecommendations,
    sortByDistance,
    scoreActivitySuitability,
    haversineKm,
};
