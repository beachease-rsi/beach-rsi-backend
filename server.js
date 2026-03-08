const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();

const connectDB = require("./config/db");
const beachRoutes = require("./routes/beachRoutes");
const { errorHandler } = require("./utils/errorHandler");
const { startWeatherRefresher } = require("./jobs/weatherRefresher");

const app = express();

// ─────────── Middleware ───────────
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// ─────────── Routes ───────────────
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        status: "ok",
        message: "Beach RSI Backend is healthy 🌊",
        uptime: `${Math.floor(process.uptime())}s`,
        timestamp: new Date().toISOString(),
    });
});

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Beach RSI Backend — Smart Recommender 🌊",
        version: "2.0.0",
        endpoints: {
            health: "GET  /api/health",
            questionnaire: "GET  /api/beach/questionnaire",
            listBeaches: "GET  /api/beach/list",
            nearbyBeaches: "GET  /api/beach/nearby?lat=15.5&lon=73.8",
            recommend: "POST /api/beach/recommend",
            rankBeaches: "GET  /api/beach/rank",
            filterBeaches: "GET  /api/beach/filter?state=Goa&activity=surfing&blueFlag=true",
            compareBeaches: "GET  /api/beach/compare?cities=goa,puri",
            beachHistory: "GET  /api/beach/history/:city",
            alertStream: "GET  /api/beach/alerts/stream?beaches=goa,vizag",
            getBeachRSI: "GET  /api/beach/:city",
            getBeachRSIEx: "GET  /api/beach/:city?activities=surfing&level=learner",
        },
    });
});

app.use("/api/beach", beachRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: `Route ${req.method} ${req.originalUrl} not found`,
    });
});

// Global error handler
app.use(errorHandler);

// ─────────── Start Server ─────────
const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`\n🌊 Beach RSI Backend v2.0`);
        console.log(`   Server:      http://localhost:${PORT}`);
        console.log(`   Health:      http://localhost:${PORT}/api/health`);
        console.log(`   Nearby:      http://localhost:${PORT}/api/beach/nearby?lat=15.5&lon=73.8`);
        console.log(`   Recommend:   POST http://localhost:${PORT}/api/beach/recommend`);
        console.log(`   Alerts SSE:  http://localhost:${PORT}/api/beach/alerts/stream?beaches=goa`);
        console.log(`   Mode:        ${process.env.NODE_ENV || "development"}\n`);
    });

    // Start 5-minute background weather refresher
    startWeatherRefresher();
};

startServer();

// Graceful shutdown
process.on("SIGTERM", () => { console.log("\n👋 SIGTERM — shutting down"); process.exit(0); });
process.on("SIGINT", () => { console.log("\n👋 SIGINT  — shutting down"); process.exit(0); });
