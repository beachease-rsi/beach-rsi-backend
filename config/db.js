const mongoose = require("mongoose");

/**
 * Connect to MongoDB Atlas
 * If MONGODB_URI is not set, the server still runs (just without persistence)
 */
const connectDB = async () => {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        console.log("⚠️  MONGODB_URI not set — running without database (data won't persist)");
        return false;
    }

    try {
        const conn = await mongoose.connect(uri);
        console.log(`✅ MongoDB connected: ${conn.connection.host}`);
        return true;
    } catch (error) {
        console.error(`❌ MongoDB connection error: ${error.message}`);
        console.log("⚠️  Server will continue without database");
        return false;
    }
};

module.exports = connectDB;
