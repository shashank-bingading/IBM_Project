const express = require("express");
const router = express.Router();
const { searchMedia, generateQuiz } = require("../controllers/mediaController");

router.get("/search", searchMedia);
router.get("/quiz", generateQuiz);

module.exports = router;
