/**
 * Weather Refresher — Background Job using node-cron
 *
 * Runs every 5 minutes.
 * Refreshes weather for beaches that are actively in the cache.
 * Detects threshold changes and emits alerts to SSE clients via alertEmitter.
 */

const cron = require("node-cron");
const { forceRefreshWeather, getAllCached } = require("../services/weatherCacheService");
const { calculateRSI } = require("../services/rsiCalculator");
const { generateAlerts, THRESHOLDS } = require("../services/alertService");
const alertEmitter = require("./alertEmitter");
const Beach = require("../models/Beach");

/**
 * Check if new weather data has crossed any danger threshold
 * compared to the previous data snapshot
 */
const hasNewDanger = (prevWeather, newWeather, prevRsi, newRsi) => {
    if (!prevWeather) return false;

    const newDangers = [];

    // RSI dropped below unsafe
    if (prevRsi?.rsiScore >= THRESHOLDS.RSI_UNSAFE && newRsi?.rsiScore < THRESHOLDS.RSI_UNSAFE) {
        newDangers.push({ type: "rsi", message: `RSI dropped to ${newRsi.rsiScore} — beach is now UNSAFE` });
    }

    // Wind jumped above dangerous threshold
    if (prevWeather.windSpeed < THRESHOLDS.WIND_DANGEROUS && newWeather.windSpeed >= THRESHOLDS.WIND_DANGEROUS) {
        newDangers.push({ type: "wind", message: `Wind speed jumped to ${newWeather.windSpeed.toFixed(1)} km/h — dangerous conditions` });
    }

    // UV jumped to extreme
    if ((prevWeather.uvi || 0) < THRESHOLDS.UV_EXTREME && (newWeather.uvi || 0) >= THRESHOLDS.UV_EXTREME) {
        newDangers.push({ type: "uv", message: `UV Index reached ${newWeather.uvi} — extreme UV danger` });
    }

    // Temperature extreme heat
    if (prevWeather.temp < THRESHOLDS.TEMP_EXTREME_HOT && newWeather.temp >= THRESHOLDS.TEMP_EXTREME_HOT) {
        newDangers.push({ type: "temperature", message: `Temperature rose to ${newWeather.temp}°C — heat stroke risk` });
    }

    // Check for official weather alerts (OpenWeather One Call 3.0)
    if (newWeather.alerts && newWeather.alerts.length > 0) {
        for (const alert of newWeather.alerts) {
            newDangers.push({
                type: "natural_calamity",
                message: alert.description || alert.event,
                source: alert.sender_name || "Weather Authority",
                event: alert.event,
            });
        }
    }

    return newDangers.length > 0 ? newDangers : false;
};

/**
 * Run a single weather refresh cycle for all cached beaches
 */
const runRefreshCycle = async () => {
    const mongoose = require("mongoose");
    if (mongoose.connection.readyState !== 1) return; // Skip if DB not connected

    const cached = getAllCached();
    if (cached.length === 0) return;

    console.log(`🔄 [${new Date().toISOString()}] Refreshing weather for ${cached.length} cached beaches...`);

    for (const cachedEntry of cached) {
        try {
            // Find the beach by key (beachId)
            const beach = await Beach.findById(cachedEntry.key).lean();
            if (!beach) continue;

            const { fresh, previous } = await forceRefreshWeather(beach) || {};
            if (!fresh) continue;

            const newRsi = calculateRSI(fresh);
            const prevRsi = previous ? calculateRSI(previous) : null;
            const dangers = hasNewDanger(previous, fresh, prevRsi, newRsi);

            if (dangers) {
                const alertResult = generateAlerts(fresh, newRsi);
                const payload = {
                    beachId: beach._id.toString(),
                    beachName: beach.name,
                    city: beach.city,
                    rsiScore: newRsi.rsiScore,
                    classification: newRsi.classification,
                    newDangers: dangers,
                    overallSafety: alertResult.overallSafety,
                    timestamp: new Date().toISOString(),
                };

                // Emit to SSE clients subscribed to this beach
                alertEmitter.emit(`alert:${beach.city}`, payload);
                alertEmitter.emit("alert:all", payload); // global channel
                console.log(`🚨 Alert emitted for ${beach.name}: ${dangers.map((d) => d.type).join(", ")}`);
            }
        } catch (err) {
            // Non-fatal — log and continue to next beach
            console.error(`⚠️  Refresh error: ${err.message}`);
        }
    }
};

/**
 * Start the background weather refresh scheduler
 * Call this once on server startup
 */
const startWeatherRefresher = () => {
    console.log("⏰ Weather refresher scheduled — every 5 minutes");

    // Run every 5 minutes
    cron.schedule("*/5 * * * *", async () => {
        try {
            await runRefreshCycle();
        } catch (err) {
            console.error("❌ Weather refresh cycle failed:", err.message);
        }
    });
};

module.exports = { startWeatherRefresher, runRefreshCycle };
