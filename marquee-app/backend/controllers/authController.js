const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const SALT_ROUNDS = 10;
const TOKEN_EXPIRY = "7d";

function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

function toPublicUser(userDoc) {
  return {
    id: userDoc._id,
    email: userDoc.email,
    profile: userDoc.profile,
    library: userDoc.library,
  };
}

/**
 * POST /api/auth/signup
 * Body: { email, password }
 */
async function signup(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: "password must be at least 8 characters" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: "an account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ email, passwordHash });

    const token = signToken(user._id);
    return res.status(201).json({ token, user: toPublicUser(user) });
  } catch (err) {
    console.error("[auth] signup error:", err.message);
    return res.status(500).json({ error: "signup failed" });
  }
}

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
    if (!user) {
      return res.status(401).json({ error: "invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "invalid email or password" });
    }

    const token = signToken(user._id);
    return res.status(200).json({ token, user: toPublicUser(user) });
  } catch (err) {
    console.error("[auth] login error:", err.message);
    return res.status(500).json({ error: "login failed" });
  }
}

/**
 * GET /api/auth/me
 * -----------------------------------------------------------------------
 * Returns the currently authenticated user, resolved from the Bearer
 * token by the requireAuth middleware (req.userId).
 * -----------------------------------------------------------------------
 */
async function me(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "user not found" });

    return res.status(200).json({ user: toPublicUser(user) });
  } catch (err) {
    console.error("[auth] me error:", err.message);
    return res.status(500).json({ error: "failed to fetch user" });
  }
}

/**
 * PATCH /api/auth/profile
 * Body: { mediaFocus, selectedGenres }
 * -----------------------------------------------------------------------
 * Saves the onboarding taste profile and marks the user as onboarded, so
 * the frontend only shows the Onboarding flow once per account — not on
 * every login.
 * -----------------------------------------------------------------------
 */
async function updateProfile(req, res) {
  try {
    const { mediaFocus, selectedGenres } = req.body;

    if (!["screen", "page", "both"].includes(mediaFocus)) {
      return res.status(400).json({ error: "a valid mediaFocus is required" });
    }
    if (!Array.isArray(selectedGenres) || selectedGenres.length < 3) {
      return res.status(400).json({ error: "at least 3 selectedGenres are required" });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "user not found" });

    user.profile = { mediaFocus, selectedGenres, onboarded: true };
    await user.save();

    return res.status(200).json({ user: toPublicUser(user) });
  } catch (err) {
    console.error("[auth] updateProfile error:", err.message);
    return res.status(500).json({ error: "failed to save profile" });
  }
}

module.exports = { signup, login, me, updateProfile };
