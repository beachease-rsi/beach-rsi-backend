const mongoose = require("mongoose");

/**
 * Beach Schema — stores metadata for each Indian beach
 * Seeded from OpenStreetMap + Blue Flag overlay
 */
const beachSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        city: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            index: true,
        },
        state: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },
        lat: {
            type: Number,
            required: true,
        },
        lon: {
            type: Number,
            required: true,
        },
        description: {
            type: String,
            default: "",
        },
        blueFlagCertified: {
            type: Boolean,
            default: false,
            index: true,
        },
        // Typical tidal character of this beach
        tideType: {
            type: String,
            enum: ["calm", "moderate", "strong"],
            default: "moderate",
        },
        // Recreational activities available at this beach
        activities: {
            type: [String],
            default: ["sunbathing", "walking", "photography"],
            enum: [
                "swimming",
                "surfing",
                "sunbathing",
                "walking",
                "photography",
                "water-sports",
                "parasailing",
                "jet-skiing",
                "kayaking",
                "snorkeling",
                "scuba-diving",
                "yoga",
                "trekking",
                "camping",
                "cycling",
                "fishing",
                "horse-riding",
                "street-food",
                "nightlife",
                "dolphin-watching",
                "sand-art",
                "shell-collecting",
                "cliff-walking",
                "ayurveda",
            ],
        },
        // OpenStreetMap source ID for traceability
        osmId: {
            type: String,
            default: null,
        },
        // Data source: "openstreetmap" | "manual"
        source: {
            type: String,
            default: "manual",
        },
    },
    {
        timestamps: true,
    }
);

// Geospatial index for future location-based queries
beachSchema.index({ lat: 1, lon: 1 });

module.exports = mongoose.model("Beach", beachSchema);
