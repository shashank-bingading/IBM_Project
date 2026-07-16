const express = require("express");
const router = express.Router();
const { signup, login, me, updateProfile } = require("../controllers/authController");
const requireAuth = require("../requireAuth");

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", requireAuth, me);
router.patch("/profile", requireAuth, updateProfile);

module.exports = router;
