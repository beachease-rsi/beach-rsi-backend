/**
 * Weather Cache Service
 *
 * Simple in-memory cache using a JavaScript Map.
 * No Redis needed — perfectly fine for a college project scale.
 *
 * Strategy:
 *   - Cache TTL: 5 minutes
 *   - On cache miss: fetch from OpenWeather API and store
 *   - On cache hit: return stored data immediately
 *   - On API error: return last known data if available (stale-while-error)
 */

const { fetchWeatherData } = require("./weatherService");

// In-memory store: beachId → { data, fetchedAt, stale }
const weatherCache = new Map();

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Get weather for a beach — from cache if fresh, else fetch live
 *
 * @param {Object} beach — Must have { _id, name, lat, lon }
 * @returns {Object} Weather data
 */
const getCachedWeather = async (beach) => {
    const key = beach._id?.toString() || `${beach.lat},${beach.lon}`;
    const cached = weatherCache.get(key);

    // Return if fresh
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
        return { ...cached.data, fromCache: true };
    }

    try {
        const fresh = await fetchWeatherData(beach.lat, beach.lon, beach.name);
        weatherCache.set(key, {
            data: fresh,
            fetchedAt: Date.now(),
            stale: false,
        });
        return { ...fresh, fromCache: false };
    } catch (err) {
        // If live fetch fails but we have stale data, use it
        if (cached) {
            console.warn(`⚠️  Weather fetch failed for ${beach.name}, using stale cache`);
            return { ...cached.data, fromCache: true, stale: true };
        }
        throw err;
    }
};

/**
 * Force-refresh weather for a beach (ignores TTL)
 * Used by the background cron job
 */
const forceRefreshWeather = async (beach) => {
    const key = beach._id?.toString() || `${beach.lat},${beach.lon}`;
    try {
        const fresh = await fetchWeatherData(beach.lat, beach.lon, beach.name);
        const previous = weatherCache.get(key);
        weatherCache.set(key, {
            data: fresh,
            fetchedAt: Date.now(),
            stale: false,
        });
        return { fresh, previous: previous?.data || null };
    } catch (err) {
        console.error(`❌ Force refresh failed for ${beach.name}: ${err.message}`);
        return null;
    }
};

/**
 * Get all currently cached beach weather entries
 * Used by the alert broadcaster to check which beaches are tracked
 */
const getAllCached = () => {
    const result = [];
    for (const [key, value] of weatherCache.entries()) {
        result.push({ key, ...value });
    }
    return result;
};

/**
 * Cache stats for debugging
 */
const getCacheStats = () => ({
    totalCached: weatherCache.size,
    entries: [...weatherCache.keys()],
});

/**
 * Clear entire cache — used for testing
 */
const clearCache = () => weatherCache.clear();

module.exports = {
    getCachedWeather,
    forceRefreshWeather,
    getAllCached,
    getCacheStats,
    clearCache,
    CACHE_TTL_MS,
};
