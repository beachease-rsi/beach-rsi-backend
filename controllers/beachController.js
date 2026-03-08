const Beach = require("../models/Beach");
const { fetchWeatherData } = require("../services/weatherService");
const { getCachedWeather } = require("../services/weatherCacheService");
const { calculateRSI } = require("../services/rsiCalculator");
const { generateAlerts, generateActivityAlerts } = require("../services/alertService");
const { getRecommendations, sortByDistance } = require("../services/recommendationService");
const { AppError, asyncHandler } = require("../utils/errorHandler");
const { ALL_ACTIVITIES, EXPERIENCE_LEVELS, ACTIVITY_DESCRIPTIONS, EXPERIENCE_DESCRIPTIONS } = require("../config/activityMatrix");
const RSIRecord = require("../models/RSIRecord");
const alertEmitter = require("../jobs/alertEmitter");

// ─────────────────────────────────────────────────────────────────────────────
// Helper: load all beaches from DB (with lean query for speed)
// ─────────────────────────────────────────────────────────────────────────────
const getAllBeaches = async () => {
    const mongoose = require("mongoose");
    if (mongoose.connection.readyState === 1) {
        const count = await Beach.countDocuments();
        if (count > 0) return Beach.find({}).lean();
    }
    // DB not connected OR not yet seeded — fall back to 200+ curated dataset
    const { BEACH_DATA } = require("../config/beachData");
    return BEACH_DATA;
};



// ─────────────────────────────────────────────────────────────────────────────
// GET /api/beach/list
// Lists all beaches with metadata (no weather)
// ─────────────────────────────────────────────────────────────────────────────
exports.listBeaches = asyncHandler(async (req, res) => {
    const beaches = await getAllBeaches();
    const states = [...new Set(beaches.map((b) => b.state))].sort();
    const activities = [...new Set(beaches.flatMap((b) => b.activities || []))].sort();

    res.json({
        success: true,
        count: beaches.length,
        availableStates: states,
        availableActivities: activities,
        blueFlagCount: beaches.filter((b) => b.blueFlagCertified).length,
        data: beaches,
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/beach/questionnaire
// Returns valid options for the frontend onboarding questionnaire
// ─────────────────────────────────────────────────────────────────────────────
exports.getQuestionnaire = asyncHandler(async (req, res) => {
    res.json({
        success: true,
        questions: [
            {
                id: "activities",
                question: "What would you like to do at the beach?",
                type: "multi-select",
                options: ALL_ACTIVITIES,
                descriptions: ACTIVITY_DESCRIPTIONS,
            },
            {
                id: "experienceLevel",
                question: "What is your experience level in your chosen activity?",
                type: "single-select",
                options: EXPERIENCE_LEVELS,
                descriptions: EXPERIENCE_DESCRIPTIONS,
            },
        ],
        note: "Once you share your location, we will find the best beaches near you for your chosen activities.",
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/beach/nearby?lat=&lon=
// Returns ALL beaches sorted by ascending distance from user — fast, no weather
// ─────────────────────────────────────────────────────────────────────────────
exports.getNearbyBeaches = asyncHandler(async (req, res) => {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
        throw new AppError("Please provide lat and lon query params. Example: ?lat=15.5&lon=73.8", 400);
    }

    const userLat = parseFloat(lat);
    const userLon = parseFloat(lon);

    if (isNaN(userLat) || isNaN(userLon)) {
        throw new AppError("lat and lon must be valid numbers", 400);
    }

    const beaches = await getAllBeaches();
    const sorted = sortByDistance(beaches, userLat, userLon);

    res.json({
        success: true,
        userLocation: { lat: userLat, lon: userLon },
        totalBeaches: sorted.length,
        note: "All beaches sorted by ascending distance from your location.",
        data: sorted,
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/beach/recommend
// Personalized beach recommender — activity + experience level aware
// ─────────────────────────────────────────────────────────────────────────────
exports.getRecommendations = asyncHandler(async (req, res) => {
    const { lat, lon, activities, experienceLevel } = req.body;

    // Validate location
    if (!lat || !lon) throw new AppError("Body must include lat and lon", 400);
    const userLat = parseFloat(lat);
    const userLon = parseFloat(lon);
    if (isNaN(userLat) || isNaN(userLon)) throw new AppError("lat and lon must be valid numbers", 400);

    // Validate activities
    if (!activities || !Array.isArray(activities) || activities.length === 0) {
        throw new AppError("Body must include at least one activity. See GET /api/beach/questionnaire for options.", 400);
    }
    const validActivities = activities.filter((a) => ALL_ACTIVITIES.includes(a));
    if (validActivities.length === 0) {
        throw new AppError(`None of the provided activities are valid. Valid options: ${ALL_ACTIVITIES.join(", ")}`, 400);
    }

    // Validate experience level
    if (!experienceLevel || !EXPERIENCE_LEVELS.includes(experienceLevel)) {
        throw new AppError(`experienceLevel must be one of: ${EXPERIENCE_LEVELS.join(", ")}`, 400);
    }

    const beaches = await getAllBeaches();

    const { recommendations, errors } = await getRecommendations({
        lat: userLat,
        lon: userLon,
        activities: validActivities,
        experienceLevel,
        beaches,
    });

    const topPick = recommendations[0];

    res.json({
        success: true,
        userLocation: { lat: userLat, lon: userLon },
        query: {
            activities: validActivities,
            experienceLevel,
        },
        totalRecommendations: recommendations.length,
        topPick: topPick
            ? `${topPick.beach.name} — Score: ${topPick.recommendationScore} (${topPick.rsi.emoji})`
            : "No data",
        recommendations,
        ...(errors.length > 0 && { errors }),
        timestamp: new Date().toISOString(),
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/beach/filter?state=Goa&activity=surfing&blueFlag=true
// Filter beaches by state, activity, Blue Flag (no weather)
// ─────────────────────────────────────────────────────────────────────────────
exports.filterBeachesEndpoint = asyncHandler(async (req, res) => {
    const { state, activity, blueFlag } = req.query;

    if (!state && !activity && blueFlag === undefined) {
        throw new AppError("Provide at least one filter: state, activity, or blueFlag", 400);
    }

    let beaches = await getAllBeaches();

    if (state) beaches = beaches.filter((b) => b.state.toLowerCase() === state.toLowerCase().trim());
    if (activity) beaches = beaches.filter((b) => (b.activities || []).includes(activity.toLowerCase().trim()));
    if (blueFlag !== undefined) {
        const isBF = blueFlag === "true" || blueFlag === true;
        beaches = beaches.filter((b) => b.blueFlagCertified === isBF);
    }

    res.json({
        success: true,
        filters: { state: state || "all", activity: activity || "all", blueFlag: blueFlag || "all" },
        count: beaches.length,
        data: beaches,
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/beach/rank
// Rank all beaches by live RSI score
// ─────────────────────────────────────────────────────────────────────────────
exports.rankBeaches = asyncHandler(async (req, res) => {
    const beaches = await getAllBeaches();

    const BATCH_SIZE = 10;
    const allResults = [];

    for (let i = 0; i < beaches.length; i += BATCH_SIZE) {
        const batch = beaches.slice(i, i + BATCH_SIZE);
        const batchResults = await Promise.all(
            batch.map(async (beach) => {
                try {
                    const weather = await getCachedWeather(beach);
                    const rsi = calculateRSI(weather);
                    const alertResult = generateAlerts(weather, rsi);
                    return {
                        rank: 0,
                        beach: { id: beach._id || beach.id, name: beach.name, city: beach.city, state: beach.state, blueFlagCertified: beach.blueFlagCertified },
                        rsiScore: rsi.rsiScore,
                        classification: rsi.classification,
                        color: rsi.color,
                        emoji: rsi.emoji,
                        overallSafety: alertResult.overallSafety,
                        alertCount: alertResult.alertCount,
                    };
                } catch (err) {
                    return { beach: { name: beach.name, city: beach.city }, error: err.message };
                }
            })
        );
        allResults.push(...batchResults);
    }

    const ranked = allResults
        .filter((r) => !r.error)
        .sort((a, b) => b.rsiScore - a.rsiScore)
        .map((item, index) => ({ ...item, rank: index + 1 }));

    const errors = allResults.filter((r) => r.error);
    const topBeach = ranked[0];

    res.json({
        success: true,
        totalBeaches: ranked.length,
        topRecommendation: topBeach ? `${topBeach.beach.name} (RSI: ${topBeach.rsiScore} ${topBeach.emoji})` : "No data",
        rankings: ranked,
        ...(errors.length > 0 && { errors }),
        timestamp: new Date().toISOString(),
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/beach/compare?cities=goa,puri
// ─────────────────────────────────────────────────────────────────────────────
exports.compareBeaches = asyncHandler(async (req, res) => {
    const { cities } = req.query;
    if (!cities) throw new AppError("Provide cities. Example: ?cities=goa,puri,mumbai", 400);

    const cityList = cities.split(",").map((c) => c.trim().toLowerCase());
    if (cityList.length < 2) throw new AppError("Provide at least 2 cities", 400);
    if (cityList.length > 5) throw new AppError("Max 5 cities at once", 400);

    const beaches = await getAllBeaches();

    const results = await Promise.all(
        cityList.map(async (city) => {
            const beach = beaches.find((b) => b.city === city);
            if (!beach) return { city, error: `Beach not found for "${city}"` };

            const weather = await getCachedWeather(beach);
            const rsi = calculateRSI(weather);
            const alertResult = generateAlerts(weather, rsi);

            return {
                beach: { name: beach.name, city: beach.city, state: beach.state, blueFlagCertified: beach.blueFlagCertified },
                rsiScore: rsi.rsiScore,
                classification: rsi.classification,
                emoji: rsi.emoji,
                color: rsi.color,
                overallSafety: alertResult.overallSafety,
                alertCount: alertResult.alertCount,
            };
        })
    );

    const sorted = results.filter((r) => !r.error).sort((a, b) => b.rsiScore - a.rsiScore);
    const errors = results.filter((r) => r.error);

    res.json({ success: true, count: sorted.length, comparison: sorted, ...(errors.length > 0 && { errors }) });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/beach/history/:city
// ─────────────────────────────────────────────────────────────────────────────
exports.getBeachHistory = asyncHandler(async (req, res) => {
    const city = req.params.city.toLowerCase().trim();
    const mongoose = require("mongoose");

    if (mongoose.connection.readyState !== 1) {
        return res.json({ success: true, message: "Database not connected — no historical data.", data: [] });
    }

    const beaches = await getAllBeaches();
    const beach = beaches.find((b) => b.city === city);
    if (!beach) throw new AppError(`Beach not found for "${city}". Use GET /api/beach/list.`, 404);

    const records = await RSIRecord.find({ city }).sort({ calculatedAt: -1 }).limit(50).select("-__v");

    res.json({ success: true, beach: beach.name, city, count: records.length, data: records });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/beach/alerts/stream?beaches=goa,vizag
// Server-Sent Events (SSE) for real-time alert push
// ─────────────────────────────────────────────────────────────────────────────
exports.streamAlerts = asyncHandler(async (req, res) => {
    const { beaches: beachParam } = req.query;
    const subscribedCities = beachParam
        ? beachParam.split(",").map((c) => c.trim().toLowerCase())
        : ["all"];

    // SSE headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.flushHeaders();

    // Send connection confirmation
    res.write(`data: ${JSON.stringify({ type: "connected", message: `Subscribed to alerts for: ${subscribedCities.join(", ")}`, timestamp: new Date().toISOString() })}\n\n`);

    // Set up listeners for each subscribed city
    const handlers = {};

    const sendAlert = (payload) => {
        res.write(`data: ${JSON.stringify({ type: "danger_alert", ...payload })}\n\n`);
    };

    if (subscribedCities.includes("all")) {
        handlers["alert:all"] = sendAlert;
        alertEmitter.on("alert:all", sendAlert);
    } else {
        for (const city of subscribedCities) {
            const event = `alert:${city}`;
            handlers[event] = sendAlert;
            alertEmitter.on(event, sendAlert);
        }
        // Also listen to global channel
        handlers["alert:all"] = sendAlert;
        alertEmitter.on("alert:all", sendAlert);
    }

    // Heartbeat every 30 sec to keep connection alive
    const heartbeat = setInterval(() => {
        res.write(`:heartbeat\n\n`);
    }, 30000);

    // Cleanup on client disconnect
    req.on("close", () => {
        clearInterval(heartbeat);
        for (const [event, handler] of Object.entries(handlers)) {
            alertEmitter.off(event, handler);
        }
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/beach/:city
// Main per-beach data endpoint with live RSI + alerts
// ─────────────────────────────────────────────────────────────────────────────
exports.getBeachData = asyncHandler(async (req, res) => {
    const city = req.params.city.toLowerCase().trim();
    const beaches = await getAllBeaches();
    const beach = beaches.find((b) => b.city === city);

    if (!beach) {
        throw new AppError(`Beach not found for "${city}". Use GET /api/beach/list to see available beaches.`, 404);
    }

    // Activity + experience level from query (optional — for experience-aware response)
    const activities = req.query.activities ? req.query.activities.split(",").map((a) => a.trim()) : [];
    const level = req.query.level || null;

    const weather = await getCachedWeather(beach);
    const rsi = calculateRSI(weather);
    const generalAlerts = generateAlerts(weather, rsi);
    const activityAlerts = (activities.length > 0 && level)
        ? generateActivityAlerts(weather, rsi, activities, level)
        : null;

    // Save record to MongoDB if connected
    try {
        const mongoose = require("mongoose");
        if (mongoose.connection.readyState === 1) {
            await RSIRecord.create({
                beachName: beach.name,
                city: beach.city,
                rsiScore: rsi.rsiScore,
                classification: rsi.classification,
                color: rsi.color,
                subScores: {
                    weather: { score: rsi.subScores.weather.score, weight: rsi.subScores.weather.weight },
                    wind: { score: rsi.subScores.wind.score, weight: rsi.subScores.wind.weight },
                    comfort: { score: rsi.subScores.comfort.score, weight: rsi.subScores.comfort.weight },
                },
                weatherData: {
                    temp: weather.temp, humidity: weather.humidity, windSpeed: weather.windSpeed,
                    clouds: weather.clouds, visibility: weather.visibility, uvi: weather.uvi,
                    description: weather.description, source: weather.source,
                },
            });
        }
    } catch (dbErr) {
        console.error("⚠️  Failed to save RSI record:", dbErr.message);
    }

    res.json({
        success: true,
        beach: {
            name: beach.name, city: beach.city, state: beach.state,
            coordinates: { lat: beach.lat, lon: beach.lon },
            description: beach.description,
            blueFlagCertified: beach.blueFlagCertified,
            tideType: beach.tideType,
            activities: beach.activities,
        },
        rsi: { score: rsi.rsiScore, classification: rsi.classification, color: rsi.color, emoji: rsi.emoji },
        safety: generalAlerts,
        ...(activityAlerts && { activitySafety: activityAlerts }),
        subScores: rsi.subScores,
        normalizedData: rsi.normalizedData,
        weather: {
            temperature: `${weather.temp}°C`,
            feelsLike: `${weather.feelsLike}°C`,
            humidity: `${weather.humidity}%`,
            windSpeed: `${weather.windSpeed.toFixed(1)} km/h`,
            cloudCover: `${weather.clouds}%`,
            visibility: `${((weather.visibility || 10000) / 1000).toFixed(1)} km`,
            uvIndex: weather.uvi,
            description: weather.description,
            dataSource: weather.source,
            fromCache: weather.fromCache,
            naturalCalamityAlerts: weather.alerts || [],
        },
        timestamp: new Date().toISOString(),
    });
});