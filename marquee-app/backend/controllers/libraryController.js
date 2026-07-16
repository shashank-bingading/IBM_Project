const User = require("../models/User");

/**
 * GET /api/library
 * -----------------------------------------------------------------------
 * Returns the authenticated user's full library array.
 * -----------------------------------------------------------------------
 */
async function getLibrary(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "user not found" });

    return res.status(200).json({ library: user.library });
  } catch (err) {
    console.error("[library] get error:", err.message);
    return res.status(500).json({ error: "failed to fetch library" });
  }
}

/**
 * POST /api/library
 * Body: { itemId, title, type, coverImage }
 * -----------------------------------------------------------------------
 * Adds a new movie/book to the user's library. No-ops with 409 if the
 * same itemId is already saved.
 * -----------------------------------------------------------------------
 */
async function addLibraryItem(req, res) {
  try {
    const { itemId, title, type, coverImage } = req.body;

    if (!itemId || !title || !["movie", "book"].includes(type)) {
      return res.status(400).json({ error: "itemId, title, and a valid type are required" });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "user not found" });

    const alreadySaved = user.library.some((entry) => entry.itemId === itemId);
    if (alreadySaved) {
      return res.status(409).json({ error: "item already saved to library" });
    }

    user.library.push({ itemId, title, type, coverImage: coverImage || "" });
    await user.save();

    return res.status(201).json({ library: user.library });
  } catch (err) {
    console.error("[library] add error:", err.message);
    return res.status(500).json({ error: "failed to add item" });
  }
}

/**
 * PATCH /api/library/:entryId
 * Body: { userRating?, reviewNotes? }
 * -----------------------------------------------------------------------
 * Updates the rating and/or review notes on an existing library entry.
 * :entryId is the sub-document _id (not the external TMDB/Books itemId).
 * -----------------------------------------------------------------------
 */
async function updateLibraryItem(req, res) {
  try {
    const { entryId } = req.params;
    const { userRating, reviewNotes } = req.body;

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "user not found" });

    const entry = user.library.id(entryId);
    if (!entry) return res.status(404).json({ error: "library entry not found" });

    if (userRating !== undefined) {
      if (!Number.isInteger(userRating) || userRating < 1 || userRating > 5) {
        return res.status(400).json({ error: "userRating must be an integer between 1 and 5" });
      }
      entry.userRating = userRating;
    }

    if (reviewNotes !== undefined) {
      entry.reviewNotes = reviewNotes;
    }

    await user.save();
    return res.status(200).json({ entry });
  } catch (err) {
    console.error("[library] update error:", err.message);
    return res.status(500).json({ error: "failed to update item" });
  }
}

/**
 * DELETE /api/library/:entryId
 * -----------------------------------------------------------------------
 * Removes a saved item from the user's library.
 * -----------------------------------------------------------------------
 */
async function deleteLibraryItem(req, res) {
  try {
    const { entryId } = req.params;

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "user not found" });

    const entry = user.library.id(entryId);
    if (!entry) return res.status(404).json({ error: "library entry not found" });

    entry.deleteOne();
    await user.save();

    return res.status(200).json({ library: user.library });
  } catch (err) {
    console.error("[library] delete error:", err.message);
    return res.status(500).json({ error: "failed to delete item" });
  }
}

module.exports = { getLibrary, addLibraryItem, updateLibraryItem, deleteLibraryItem };
