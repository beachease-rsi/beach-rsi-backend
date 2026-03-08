const mongoose = require("mongoose");

/**
 * RSI Record Schema — stores historical RSI calculations
 * Each time someone queries a beach, the result is saved here
 */
const rsiRecordSchema = new mongoose.Schema(
    {
        beachName: {
            type: String,
            required: true,
        },
        city: {
            type: String,
            required: true,
            lowercase: true,
            index: true,
        },
        rsiScore: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },
        classification: {
            type: String,
            enum: ["Safe", "Moderate", "Risky"],
            required: true,
        },
        color: {
            type: String,
            enum: ["green", "yellow", "red"],
        },
        subScores: {
            weather: { score: Number, weight: String },
            wind: { score: Number, weight: String },
            comfort: { score: Number, weight: String },
        },
        weatherData: {
            temp: Number,
            humidity: Number,
            windSpeed: Number,
            clouds: Number,
            visibility: Number,
            uvi: Number,
            description: String,
            source: String,
        },
        calculatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Auto-expire old records after 30 days to save storage
rsiRecordSchema.index({ calculatedAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

module.exports = mongoose.model("RSIRecord", rsiRecordSchema);
