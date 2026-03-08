/**
 * Beach Seeder Script
 *
 * Sources all Indian beaches from the OpenStreetMap Overpass API (free),
 * then overlays the 18 Blue Flag certified beaches with verified data.
 * Seeds all records into MongoDB.
 *
 * Usage:
 *   node scripts/seedBeaches.js           — full seed
 *   node scripts/seedBeaches.js --dry-run — preview without writing
 *
 * Run this ONCE to populate the DB. Re-run anytime to refresh OSM data.
 */

require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const axios = require("axios");
const mongoose = require("mongoose");
const Beach = require("../models/Beach");

const DRY_RUN = process.argv.includes("--dry-run");

const { BEACH_DATA } = require("../config/beachData");

const seedBeaches = async () => {

// deduplicate the imported BEACH_DATA
const deduped = [];
const seenNames = new Set();

// Iterate manually to deduplicate by strict string match on name preventing duplicate keys
for (const beach of BEACH_DATA) {
    if (!seenNames.has(beach.name)) {
        deduped.push(beach);
        seenNames.add(beach.name);
    }
}

const blueFlags = deduped.filter(b => b.blueFlagCertified).length;

console.log(`📊 Final unique beach count: ${deduped.length}`);
console.log(`⭐ Blue Flag beaches: ${blueFlags}`);

if (DRY_RUN) {
    console.log("\n🔍 Sample of beaches to be seeded:");
    deduped.slice(0, 10).forEach((b, i) => {
        console.log(`  ${i + 1}. ${b.name} — ${b.state} ${b.blueFlagCertified ? "⭐ BLUE FLAG" : ""}`);
    });
    console.log(`\n  ... and ${deduped.length - 10} more`);
    console.log("\n✅ Dry run complete. Run without --dry-run to seed.\n");
    return;
}

    // 1. Connect to MongoDB
    if (!DRY_RUN) {
        const mongoUri = process.env.MONGODB_URI;
        if (!mongoUri) {
            console.error("❌ MONGODB_URI not set in .env");
            process.exit(1);
        }
        await mongoose.connect(mongoUri);
        console.log("✅ MongoDB connected\n");
    }

    // 5. Clear existing and insert fresh
    const existing = await Beach.countDocuments();
    console.log(`\n🗑️  Clearing ${existing} existing beach records...`);
    await Beach.deleteMany({});

console.log(`📥 Inserting ${deduped.length} beaches...`);
const result = await Beach.insertMany(deduped, { ordered: false });
console.log(`\n✅ Successfully seeded ${result.length} beaches`);
console.log(`⭐ Blue Flag certified: ${blueFlags}`);
console.log(`🗺️  States covered: ${[...new Set(deduped.map((b) => b.state))].length}`);

await mongoose.disconnect();
console.log("\n👋 Done. MongoDB connection closed.\n");
};

seedBeaches().catch((err) => {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
});
