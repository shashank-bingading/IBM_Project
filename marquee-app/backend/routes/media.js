const express = require("express");
const router = express.Router();
const { searchMedia, generateQuiz, getRecommendations } = require("../controllers/mediaController");

// Import your auth middleware directly from the backend root folder
const requireAuth = require("../requireAuth"); 

router.get("/search", searchMedia);
router.get("/quiz", generateQuiz);

// Mount the recommendations route with your actual requireAuth middleware
router.get("/recommendations", requireAuth, getRecommendations);

module.exports = router;