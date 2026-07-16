const express = require("express");
const router = express.Router();
const requireAuth = require("../requireAuth");
const {
  getLibrary,
  addLibraryItem,
  updateLibraryItem,
  deleteLibraryItem,
} = require("../controllers/libraryController");

// Every route here requires a valid Bearer token.
router.use(requireAuth);

router.get("/", getLibrary);
router.post("/", addLibraryItem);
router.patch("/:entryId", updateLibraryItem);
router.delete("/:entryId", deleteLibraryItem);

module.exports = router;
