/**
 * RSI (Recreational Suitability Index) Calculation Engine
 *
 * Formula:
 *   RSI = (0.4 × Weather Score) + (0.3 × Wind Score) + (0.3 × Comfort Score)
 *
 * Each sub-score is normalized to 0–100 scale.
 *
 * Classification:
 *   80–100 → 🟢 Safe
 *   60–79  → 🟡 Moderate
 *   0–59   → 🔴 Risky
 */

// ==================== SCORING FUNCTIONS ====================

/**
 * Normalize a value to 0–100 scale using min/max clamping
 * Lower raw values get higher scores when inverted=true
 */
const normalize = (value, min, max, inverted = false) => {
    const clamped = Math.max(min, Math.min(max, value));
    const score = ((clamped - min) / (max - min)) * 100;
    return inverted ? 100 - score : score;
};

/**
 * Temperature Score (0–100)
 * Ideal range: 25–32°C for beach activities
 * Below 20°C or above 40°C → very low score
 */
const getTemperatureScore = (temp) => {
    if (temp >= 25 && temp <= 32) return 100;         // Ideal beach temperature
    if (temp >= 22 && temp < 25) return 80;           // Slightly cool
    if (temp > 32 && temp <= 35) return 75;           // Warm but okay
    if (temp >= 18 && temp < 22) return 50;           // Too cool
    if (temp > 35 && temp <= 38) return 45;           // Too hot
    if (temp > 38) return 20;                          // Dangerously hot
    return 30;                                         // Too cold (< 18°C)
};

/**
 * Cloud Cover Score (0–100)
 * Partly cloudy is ideal for beach (some shade)
 * Full overcast or very dark → lower score
 */
const getCloudScore = (clouds) => {
    if (clouds >= 10 && clouds <= 40) return 100;     // Light clouds, ideal
    if (clouds < 10) return 85;                        // Clear sky, good but hot
    if (clouds > 40 && clouds <= 60) return 70;       // Moderate clouds
    if (clouds > 60 && clouds <= 80) return 45;       // Heavy clouds
    return 25;                                         // Overcast (> 80%)
};

/**
 * Visibility Score (0–100)
 * Higher visibility → better score
 */
const getVisibilityScore = (visibility) => {
    return normalize(visibility, 1000, 10000);         // 1km = 0, 10km = 100
};

/**
 * Wind Speed Score (0–100)
 * Light breeze is ideal, strong winds are dangerous
 */
const getWindSpeedScore = (windSpeed) => {
    if (windSpeed <= 10) return 100;                   // Calm / light breeze
    if (windSpeed <= 20) return 80;                    // Gentle breeze
    if (windSpeed <= 30) return 55;                    // Moderate wind
    if (windSpeed <= 40) return 30;                    // Strong wind — risky
    return 10;                                         // Dangerous wind (> 40 km/h)
};

/**
 * Wind Gust Score (0–100)
 * Sudden gusts can be dangerous for swimmers
 */
const getGustScore = (gust) => {
    if (gust <= 15) return 100;
    if (gust <= 25) return 75;
    if (gust <= 35) return 45;
    if (gust <= 50) return 20;
    return 5;                                          // Extreme gusts
};

/**
 * Humidity Score (0–100)
 * Ideal: 40–70% for comfortable beach experience
 */
const getHumidityScore = (humidity) => {
    if (humidity >= 40 && humidity <= 70) return 100;  // Comfortable
    if (humidity >= 30 && humidity < 40) return 75;    // Slightly dry
    if (humidity > 70 && humidity <= 80) return 70;    // Slightly humid
    if (humidity > 80 && humidity <= 90) return 40;    // Uncomfortable
    if (humidity > 90) return 20;                      // Very humid
    return 50;                                         // Very dry (< 30%)
};

/**
 * UV Index Score (0–100)
 * Moderate UV is fine, extreme UV is risky
 * WHO UV Index scale: 0–2 Low, 3–5 Moderate, 6–7 High, 8–10 Very High, 11+ Extreme
 */
const getUVScore = (uvi) => {
    if (uvi <= 2) return 100;                          // Low UV — safe
    if (uvi <= 5) return 85;                           // Moderate — sunscreen recommended
    if (uvi <= 7) return 60;                           // High — caution
    if (uvi <= 10) return 30;                          // Very high — risky
    return 10;                                         // Extreme UV — dangerous
};

// ==================== MAIN RSI CALCULATOR ====================

/**
 * Calculate the RSI score from weather data
 *
 * @param {Object} weather - Normalized weather data from weatherService
 * @returns {Object} RSI result with score, classification, sub-scores, and details
 */
const calculateRSI = (weather) => {
    // --- Individual parameter scores ---
    const tempScore = getTemperatureScore(weather.temp);
    const cloudScore = getCloudScore(weather.clouds);
    const visibilityScore = getVisibilityScore(weather.visibility);
    const windSpeedScore = getWindSpeedScore(weather.windSpeed);
    const gustScore = getGustScore(weather.windGust || weather.windSpeed);
    const humidityScore = getHumidityScore(weather.humidity);
    const uvScore = getUVScore(weather.uvi || 5);

    // --- Sub-category scores (averaged) ---
    const weatherScore = Math.round((tempScore + cloudScore + visibilityScore) / 3);
    const windScore = Math.round((windSpeedScore + gustScore) / 2);
    const comfortScore = Math.round((humidityScore + uvScore) / 2);

    // --- Final RSI (weighted) ---
    const rsiScore = Math.round(
        (0.4 * weatherScore) + (0.3 * windScore) + (0.3 * comfortScore)
    );

    // --- Classification (4-tier as per BeachEase spec) ---
    let classification, color, emoji;
    if (rsiScore >= 80) {
        classification = "Safe";
        color = "green";
        emoji = "🟢";
    } else if (rsiScore >= 60) {
        classification = "Moderate";
        color = "yellow";
        emoji = "🟡";
    } else if (rsiScore >= 36) {
        classification = "Risky";
        color = "orange";
        emoji = "🟠";
    } else {
        classification = "Unsafe";
        color = "red";
        emoji = "🔴";
    }

    // --- 0–1 Normalized Data (Dclean) for college report ---
    const normalizedData = {
        temperature: normalizeToZeroOne(weather.temp, 10, 45),
        humidity: normalizeToZeroOne(weather.humidity, 0, 100),
        windSpeed: normalizeToZeroOne(weather.windSpeed, 0, 60),
        cloudCover: normalizeToZeroOne(weather.clouds, 0, 100),
        visibility: normalizeToZeroOne(weather.visibility, 0, 10000),
        uvIndex: normalizeToZeroOne(weather.uvi || 0, 0, 15),
    };

    return {
        rsiScore,
        classification,
        color,
        emoji,
        subScores: {
            weather: {
                score: weatherScore,
                weight: "40%",
                breakdown: {
                    temperature: { value: weather.temp, unit: "°C", score: tempScore },
                    cloudCover: { value: weather.clouds, unit: "%", score: cloudScore },
                    visibility: { value: weather.visibility, unit: "m", score: visibilityScore },
                },
            },
            wind: {
                score: windScore,
                weight: "30%",
                breakdown: {
                    windSpeed: { value: weather.windSpeed, unit: "km/h", score: windSpeedScore },
                    windGust: { value: weather.windGust, unit: "km/h", score: gustScore },
                },
            },
            comfort: {
                score: comfortScore,
                weight: "30%",
                breakdown: {
                    humidity: { value: weather.humidity, unit: "%", score: humidityScore },
                    uvIndex: { value: weather.uvi, unit: "", score: uvScore },
                },
            },
        },
        normalizedData,
    };
};

/**
 * Min-Max normalization to 0–1 range (Dclean)
 * Used for the college report's preprocessing step
 */
const normalizeToZeroOne = (value, min, max) => {
    const clamped = Math.max(min, Math.min(max, value));
    return parseFloat(((clamped - min) / (max - min)).toFixed(4));
};

module.exports = { calculateRSI };
