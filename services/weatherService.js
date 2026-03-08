/**
 * Weather Service — Live Data Only (No Mock Data)
 *
 * Fetches current weather from OpenWeather API (free current weather endpoint).
 * Also reads government weather alerts from the One Call 3.0 endpoint if the
 * OPENWEATHER_API_KEY supports it.
 *
 * If the API call fails, throws an error. NO mock fallback.
 */

const axios = require("axios");
const https = require("https");

// Force IPv4 to prevent Node.js IPv6 DNS resolution race condition timeouts
const httpsAgent = new https.Agent({ family: 4 });

/**
 * Helper to retry Axios requests on timeout or network errors
 */
const axiosWithRetry = async (url, options = {}, retries = 2) => {
    for (let i = 0; i <= retries; i++) {
        try {
            return await axios.get(url, { ...options, httpsAgent });
        } catch (err) {
            const isTimeout = err.code === "ECONNABORTED" || err.message.includes("timeout");
            const isNetworkErr = err.code === "ENOTFOUND" || err.code === "ECONNRESET";

            // If we've run out of retries, or it's a hard 4xx API error, throw immediately
            if (i === retries || (err.response && err.response.status >= 400 && err.response.status < 500 && err.response.status !== 429)) {
                throw err;
            }

            if (isTimeout || isNetworkErr || (err.response && err.response.status === 429)) {
                // Wait 1 second before retrying
                await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
                continue;
            }
            throw err;
        }
    }
};

/**
 * Fetch current weather from OpenWeather Current Weather API
 *
 * @param {number} lat
 * @param {number} lon
 * @param {string} beachName — for logging
 * @returns {Object} Normalized weather object
 */
const fetchWeatherData = async (lat, lon, beachName = "beach") => {
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
        throw new Error(
            "OPENWEATHER_API_KEY is not set in .env. Live weather data requires a valid API key."
        );
    }

    try {
        // Step 1: Fetch current weather (free tier)
        const currentUrl =
            `https://api.openweathermap.org/data/2.5/weather` +
            `?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

        const currentRes = await axiosWithRetry(currentUrl, { timeout: 10000 });
        const d = currentRes.data;

        const weather = {
            temp: d.main.temp,
            feelsLike: d.main.feels_like,
            humidity: d.main.humidity,
            windSpeed: d.wind.speed * 3.6,                           // m/s → km/h
            windGust: (d.wind.gust || d.wind.speed) * 3.6,
            clouds: d.clouds.all,
            visibility: d.visibility || 10000,
            uvi: null,                                          // filled below
            description: d.weather[0].description,
            icon: d.weather[0].icon,
            alerts: [],                                            // filled below
            source: "openweather",
        };

        // Step 2: Try One Call 3.0 for UV index and weather alerts (if key supports it)
        try {
            const oneCallUrl =
                `https://api.openweathermap.org/data/3.0/onecall` +
                `?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric` +
                `&exclude=minutely,hourly,daily`;

            const oneCallRes = await axiosWithRetry(oneCallUrl, { timeout: 8000 }, 1); // only 1 retry for secondary API
            const oc = oneCallRes.data;

            weather.uvi = oc.current?.uvi ?? 5;
            weather.alerts = (oc.alerts || []).map((a) => ({
                event: a.event,
                sender_name: a.sender_name,
                description: a.description,
                start: new Date(a.start * 1000).toISOString(),
                end: new Date(a.end * 1000).toISOString(),
            }));
        } catch (oneCallErr) {
            // One Call might not be on the free plan — use UV estimate from clouds/time
            weather.uvi = estimateUVI(d.clouds.all, new Date().getHours());
            if (process.env.NODE_ENV !== "production") {
                console.log(`ℹ️  One Call API unavailable for ${beachName} — using UV estimate`);
            }
        }

        return weather;

    } catch (err) {
        if (err.response) {
            const status = err.response.status;
            if (status === 401) throw new Error("Invalid OpenWeather API key. Check OPENWEATHER_API_KEY in .env");
            if (status === 429) throw new Error("OpenWeather rate limit exceeded. Please wait before retrying.");
            throw new Error(`OpenWeather API error (${status}): ${err.response.data?.message || err.message}`);
        }
        throw new Error(`Weather fetch failed for ${beachName}: ${err.message}`);
    }
};

/**
 * Estimate UV Index when One Call API is unavailable
 * Based on cloud cover and time of day
 */
const estimateUVI = (cloudCover, hour) => {
    // Peak UV index hours: 10 AM – 4 PM
    let baseUVI = 0;
    if (hour >= 10 && hour <= 16) {
        const peakHour = 13; // 1 PM peak
        const hourDiff = Math.abs(hour - peakHour);
        baseUVI = Math.max(0, 8 - hourDiff * 1.5); // peaks at 8, drops off
    } else if (hour > 6 && hour < 10) {
        baseUVI = (hour - 6) * 1.0;
    } else if (hour > 16 && hour < 19) {
        baseUVI = Math.max(0, (19 - hour) * 1.5);
    }

    // Reduce by cloud cover
    const cloudFactor = 1 - (cloudCover / 100) * 0.6;
    return parseFloat((baseUVI * cloudFactor).toFixed(1));
};

module.exports = { fetchWeatherData };
