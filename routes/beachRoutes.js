const express = require("express");
const router = express.Router();

const {
    listBeaches,
    getQuestionnaire,
    getNearbyBeaches,
    getRecommendations,
    filterBeachesEndpoint,
    rankBeaches,
    compareBeaches,
    getBeachHistory,
    streamAlerts,
    getBeachData,
} = require("../controllers/beachController");

// ── Meta / Discovery ──────────────────────────────────────────────
// GET /api/beach/list                 — All beaches (no weather)
router.get("/list", listBeaches);

// GET /api/beach/questionnaire        — Onboarding question schema
router.get("/questionnaire", getQuestionnaire);

// ── Location-Aware ────────────────────────────────────────────────
// GET /api/beach/nearby?lat=&lon=     — All beaches sorted ascending distance
router.get("/nearby", getNearbyBeaches);

// POST /api/beach/recommend           — Personalized recommendations
router.post("/recommend", getRecommendations);

// ── Explore / Filter ──────────────────────────────────────────────
// GET /api/beach/rank                 — All ranked by live RSI
router.get("/rank", rankBeaches);

// GET /api/beach/filter?state=&activity=&blueFlag=
router.get("/filter", filterBeachesEndpoint);

// GET /api/beach/compare?cities=goa,puri
router.get("/compare", compareBeaches);

// ── Real-Time ─────────────────────────────────────────────────────
// GET /api/beach/alerts/stream?beaches=goa,vizag   — SSE alert stream
router.get("/alerts/stream", streamAlerts);

// ── Per-Beach ─────────────────────────────────────────────────────
// GET /api/beach/history/:city
router.get("/history/:city", getBeachHistory);

// GET /api/beach/:city                — Live RSI + weather (must be last)
// Optional: ?activities=surfing,swimming&level=learner
router.get("/:city", getBeachData);

module.exports = router;