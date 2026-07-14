const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * LibraryItem (sub-document, embedded — no own collection)
 * -----------------------------------------------------------------------
 * A single saved movie/show/book entry inside a user's library array.
 * `itemId` is the external identifier from TMDB or Google Books, kept as
 * a string since the two providers use different ID formats.
 * -----------------------------------------------------------------------
 */
const libraryItemSchema = new Schema(
  {
    itemId: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["movie", "book"],
      required: true,
    },
    coverImage: {
      type: String,
      default: "",
    },
    userRating: {
      type: Number,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "userRating must be an integer between 1 and 5",
      },
    },
    reviewNotes: {
      type: String,
      default: "",
      maxlength: 2000,
    },
  },
  { timestamps: true, _id: true }
);

/**
 * Profile (sub-document)
 * -----------------------------------------------------------------------
 * Captures onboarding output: media focus + genre taste profile, used to
 * seed the /api/media/quiz generative trivia route.
 * -----------------------------------------------------------------------
 */
const profileSchema = new Schema(
  {
    mediaFocus: {
      type: String,
      enum: ["screen", "page", "both"],
      default: "both",
    },
    selectedGenres: {
      type: [String],
      default: [],
    },
    onboarded: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

/**
 * User (top-level collection)
 * -----------------------------------------------------------------------
 */
const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // never return by default on find()
    },
    profile: {
      type: profileSchema,
      default: () => ({}),
    },
    library: {
      type: [libraryItemSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
