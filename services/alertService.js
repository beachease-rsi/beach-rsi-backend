/**
 * Alert Service — Safety Alerts (General + Experience-Aware)
 *
 * Two exported functions:
 *   1. generateAlerts(weather, rsi)
 *      — Original general-purpose alert generator (used by getBeachData)
 *
 *   2. generateActivityAlerts(weather, rsi, activities, experienceLevel)
 *      — New experience-aware alert generator (used by recommender)
 */

const { getActivityConfig } = require("../config/activityMatrix");

// ==================== General Alert Thresholds ====================

const THRESHOLDS = {
    UV_HIGH: 8,
    UV_EXTREME: 11,
    RSI_UNSAFE: 36,
    RSI_UNSUITABLE: 50,
    WIND_HIGH: 40,
    WIND_DANGEROUS: 50,
    TEMP_EXTREME_HOT: 38,
    TEMP_COLD: 18,
    HUMIDITY_EXTREME: 90,
    VISIBILITY_LOW: 2000,
};

// ==================== General Alert Generator ====================

/**
 * Generate general (non-activity-specific) safety alerts
 * Used by the main /api/beach/:city endpoint
 */
const generateAlerts = (weather, rsi) => {
    const alerts = [];

    // RSI-based
    if (rsi.rsiScore < THRESHOLDS.RSI_UNSAFE) {
        alerts.push({ level: "DANGER", emoji: "🔴", category: "safety", title: "Beach Not Safe", message: `RSI score is ${rsi.rsiScore}/100 — beach conditions are unsafe for recreation. Avoid visiting.`, threshold: `RSI < ${THRESHOLDS.RSI_UNSAFE}` });
    } else if (rsi.rsiScore < THRESHOLDS.RSI_UNSUITABLE) {
        alerts.push({ level: "WARNING", emoji: "🟠", category: "safety", title: "Beach Not Suitable for Recreation", message: `RSI score is ${rsi.rsiScore}/100 — conditions are poor. Visit with caution.`, threshold: `RSI < ${THRESHOLDS.RSI_UNSUITABLE}` });
    }

    // UV
    if (weather.uvi >= THRESHOLDS.UV_EXTREME) {
        alerts.push({ level: "DANGER", emoji: "🔴", category: "uv", title: "Extreme UV Radiation", message: `UV Index is ${weather.uvi} — extremely dangerous. Avoid sun exposure between 10 AM – 4 PM.`, threshold: `UV ≥ ${THRESHOLDS.UV_EXTREME}` });
    } else if (weather.uvi >= THRESHOLDS.UV_HIGH) {
        alerts.push({ level: "WARNING", emoji: "🟠", category: "uv", title: "High UV Alert", message: `UV Index is ${weather.uvi} — apply SPF 50+ sunscreen, wear protective clothing and sunglasses.`, threshold: `UV ≥ ${THRESHOLDS.UV_HIGH}` });
    }

    // Wind
    if (weather.windSpeed >= THRESHOLDS.WIND_DANGEROUS) {
        alerts.push({ level: "DANGER", emoji: "🔴", category: "wind", title: "Dangerous Wind Conditions", message: `Wind speed is ${weather.windSpeed.toFixed(1)} km/h — water activities are extremely dangerous.`, threshold: `Wind ≥ ${THRESHOLDS.WIND_DANGEROUS} km/h` });
    } else if (weather.windSpeed >= THRESHOLDS.WIND_HIGH) {
        alerts.push({ level: "WARNING", emoji: "🟠", category: "wind", title: "High Wind Warning", message: `Wind speed is ${weather.windSpeed.toFixed(1)} km/h — avoid swimming and water sports.`, threshold: `Wind ≥ ${THRESHOLDS.WIND_HIGH} km/h` });
    }

    // Temperature
    if (weather.temp >= THRESHOLDS.TEMP_EXTREME_HOT) {
        alerts.push({ level: "WARNING", emoji: "🟠", category: "temperature", title: "Extreme Heat Alert", message: `Temperature is ${weather.temp}°C — risk of heat stroke. Stay hydrated and seek shade.`, threshold: `Temp ≥ ${THRESHOLDS.TEMP_EXTREME_HOT}°C` });
    } else if (weather.temp <= THRESHOLDS.TEMP_COLD) {
        alerts.push({ level: "CAUTION", emoji: "🟡", category: "temperature", title: "Cold Weather Advisory", message: `Temperature is ${weather.temp}°C — too cold for comfortable beach activities.`, threshold: `Temp ≤ ${THRESHOLDS.TEMP_COLD}°C` });
    }

    // Humidity
    if (weather.humidity >= THRESHOLDS.HUMIDITY_EXTREME) {
        alerts.push({ level: "CAUTION", emoji: "🟡", category: "humidity", title: "High Humidity Advisory", message: `Humidity is ${weather.humidity}% — uncomfortable conditions, risk of dehydration.`, threshold: `Humidity ≥ ${THRESHOLDS.HUMIDITY_EXTREME}%` });
    }

    // Visibility
    if (weather.visibility <= THRESHOLDS.VISIBILITY_LOW) {
        alerts.push({ level: "CAUTION", emoji: "🟡", category: "visibility", title: "Low Visibility", message: `Visibility is ${(weather.visibility / 1000).toFixed(1)} km — poor conditions for water activities.`, threshold: `Visibility ≤ ${THRESHOLDS.VISIBILITY_LOW / 1000} km` });
    }

    // All clear
    if (alerts.length === 0) {
        alerts.push({ level: "INFO", emoji: "🟢", category: "safety", title: "Conditions Look Good!", message: "No safety concerns detected. Enjoy your beach visit!", threshold: null });
    }

    // Overall safety summary
    const levels = alerts.map((a) => a.level);
    let overallSafety;
    if (levels.includes("DANGER")) overallSafety = "UNSAFE";
    else if (levels.includes("WARNING")) overallSafety = "CAUTION";
    else if (levels.includes("CAUTION")) overallSafety = "MODERATE";
    else overallSafety = "SAFE";

    return {
        overallSafety,
        alertCount: alerts.filter((a) => a.level !== "INFO").length,
        alerts,
    };
};

// ==================== Experience-Aware Alert Generator ====================

/**
 * Generate experience-specific alerts for chosen activities
 * Used by the recommender system
 *
 * @param {Object} weather         — weather data
 * @param {Object} rsi             — RSI result from rsiCalculator
 * @param {Array}  activities      — e.g., ["surfing", "swimming"]
 * @param {string} experienceLevel — "learner" | "intermediate" | "pro"
 * @returns {{ overallSafety, alertCount, alerts[] }}
 */
const generateActivityAlerts = (weather, rsi, activities = [], experienceLevel = "intermediate") => {
    const alerts = [];
    const levelLabel = experienceLevel.charAt(0).toUpperCase() + experienceLevel.slice(1);

    // ---- Activity-specific alerts ----
    for (const activity of activities) {
        const config = getActivityConfig(activity, experienceLevel);
        if (!config) continue;

        const actLabel = activity.charAt(0).toUpperCase() + activity.slice(1).replace(/-/g, " ");

        // Wind check
        if (config.windSpeed) {
            const wind = weather.windSpeed;
            if (wind >= config.windSpeed.danger) {
                alerts.push({
                    level: "DANGER",
                    emoji: "🔴",
                    category: "wind",
                    activity,
                    title: `${actLabel} — Wind Too High (${levelLabel})`,
                    message: `Wind is ${wind.toFixed(1)} km/h. Danger threshold for a ${levelLabel.toLowerCase()} ${actLabel.toLowerCase()} is ${config.windSpeed.danger} km/h. ${config.notes}`,
                });
            } else if (Array.isArray(config.windSpeed.caution) && wind >= config.windSpeed.caution[0]) {
                alerts.push({
                    level: "WARNING",
                    emoji: "🟠",
                    category: "wind",
                    activity,
                    title: `${actLabel} — Wind Caution (${levelLabel})`,
                    message: `Wind is ${wind.toFixed(1)} km/h — approaching challenging conditions for a ${levelLabel.toLowerCase()} ${actLabel.toLowerCase()}. ${config.notes}`,
                });
            } else if (Array.isArray(config.windSpeed.ideal) && wind >= config.windSpeed.ideal[0] && wind <= config.windSpeed.ideal[1]) {
                alerts.push({
                    level: "INFO",
                    emoji: "🟢",
                    category: "wind",
                    activity,
                    title: `${actLabel} — Ideal Wind (${levelLabel})`,
                    message: `Wind is ${wind.toFixed(1)} km/h — ideal for ${levelLabel.toLowerCase()} ${actLabel.toLowerCase()}!`,
                });
            }
        }

        // UV check
        if (config.uvi) {
            const uvi = weather.uvi || 0;
            if (uvi >= config.uvi.danger) {
                alerts.push({
                    level: "DANGER",
                    emoji: "🔴",
                    category: "uv",
                    activity,
                    title: `${actLabel} — Extreme UV (${levelLabel})`,
                    message: `UV Index is ${uvi} — dangerously high for outdoor ${actLabel.toLowerCase()}. Wear SPF 50+ and limit exposure.`,
                });
            } else if (uvi >= config.uvi.caution) {
                alerts.push({
                    level: "CAUTION",
                    emoji: "🟡",
                    category: "uv",
                    activity,
                    title: `${actLabel} — High UV (${levelLabel})`,
                    message: `UV Index is ${uvi} — apply sunscreen before ${actLabel.toLowerCase()}.`,
                });
            }
        }

        // Visibility check
        if (config.visibility?.min) {
            const vis = weather.visibility || 10000;
            if (vis < config.visibility.min) {
                alerts.push({
                    level: "WARNING",
                    emoji: "🟠",
                    category: "visibility",
                    activity,
                    title: `${actLabel} — Low Visibility (${levelLabel})`,
                    message: `Visibility is ${(vis / 1000).toFixed(1)} km — below safe minimum (${(config.visibility.min / 1000).toFixed(1)} km) for ${levelLabel.toLowerCase()} ${actLabel.toLowerCase()}.`,
                });
            }
        }
    }

    // ---- General RSI alert (applies regardless of activity) ----
    if (rsi.rsiScore < 36) {
        alerts.push({
            level: "DANGER",
            emoji: "🔴",
            category: "safety",
            activity: null,
            title: "Overall Beach Safety — UNSAFE",
            message: `RSI score is ${rsi.rsiScore}/100. General beach conditions are extremely unsafe regardless of activity or experience level.`,
        });
    } else if (rsi.rsiScore < 50) {
        alerts.push({
            level: "WARNING",
            emoji: "🟠",
            category: "safety",
            activity: null,
            title: "Overall Beach Safety — CAUTION",
            message: `RSI score is ${rsi.rsiScore}/100. Proceed with caution. Check specific activity alerts above.`,
        });
    }

    // ---- All clear ----
    const warningAlerts = alerts.filter((a) => a.level !== "INFO");
    if (warningAlerts.length === 0) {
        alerts.push({
            level: "INFO",
            emoji: "🟢",
            category: "safety",
            activity: null,
            title: "All Clear!",
            message: `Conditions look great for a ${levelLabel.toLowerCase()} doing ${activities.join(", ")} here. Enjoy!`,
        });
    }

    // Overall safety
    const levels = alerts.map((a) => a.level);
    let overallSafety;
    if (levels.includes("DANGER")) overallSafety = "UNSAFE";
    else if (levels.includes("WARNING")) overallSafety = "CAUTION";
    else if (levels.includes("CAUTION")) overallSafety = "MODERATE";
    else overallSafety = "SAFE";

    return {
        overallSafety,
        experienceLevel,
        alertCount: warningAlerts.length,
        alerts,
    };
};

module.exports = { generateAlerts, generateActivityAlerts, THRESHOLDS };
