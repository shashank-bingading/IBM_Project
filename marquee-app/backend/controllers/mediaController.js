// backend/controllers/mediaController.js
const User = require("../models/User");

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const GOOGLE_BOOKS_BASE_URL = "https://www.googleapis.com/books/v1/volumes";
const GROQ_BASE_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.1-8b-instant";

/**
 * GET /api/media/search?query=...&type=movie|book
 * -----------------------------------------------------------------------
 * Thin proxy over TMDB (movies/shows) and the Google Books API.
 * -----------------------------------------------------------------------
 */
async function searchMedia(req, res) {
  try {
    const { query, type } = req.query;

    if (!query) {
      return res.status(400).json({ error: "query parameter is required" });
    }
    if (!["movie", "book"].includes(type)) {
      return res.status(400).json({ error: "type must be 'movie' or 'book'" });
    }

    if (type === "movie") {
      return res.status(200).json({ results: await searchTMDB(query) });
    }

    return res.status(200).json({ results: await searchGoogleBooks(query) });
  } catch (err) {
    console.error("[media] search error:", err.message);
    return res.status(502).json({ error: "upstream media search failed" });
  }
}

async function searchTMDB(query) {
  const url = new URL(`${TMDB_BASE_URL}/search/multi`);
  url.searchParams.set("query", query);
  url.searchParams.set("include_adult", "false");

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
      accept: "application/json",
    },
  });

  if (!response.ok) throw new Error(`TMDB responded ${response.status}`);
  const data = await response.json();

  return (data.results || [])
    .filter((item) => item.media_type === "movie" || item.media_type === "tv")
    .map((item) => ({
      itemId: String(item.id),
      title: item.title || item.name,
      type: "movie",
      coverImage: item.poster_path
        ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
        : null,
      overview: item.overview,
    }));
}

async function searchGoogleBooks(query) {
  const url = new URL(GOOGLE_BOOKS_BASE_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("key", process.env.GOOGLE_BOOKS_API_KEY);
  url.searchParams.set("maxResults", "20");

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Google Books responded ${response.status}`);
  const data = await response.json();

  return (data.items || []).map((item) => ({
    itemId: item.id,
    title: item.volumeInfo?.title,
    type: "book",
    coverImage: item.volumeInfo?.imageLinks?.thumbnail || null,
    overview: item.volumeInfo?.description || "",
  }));
}

/**
 * GET /api/media/quiz?selectedGenres=cyberpunk,gothic,dark-academia
 * -----------------------------------------------------------------------
 * Generates 3 multiple-choice trivia questions via Groq.
 * -----------------------------------------------------------------------
 */
async function generateQuiz(req, res) {
  try {
    const rawGenres = req.query.selectedGenres;
    const selectedGenres = Array.isArray(rawGenres)
      ? rawGenres
      : typeof rawGenres === "string"
      ? rawGenres.split(",").map((g) => g.trim()).filter(Boolean)
      : [];

    if (selectedGenres.length === 0) {
      return res.status(400).json({ error: "selectedGenres is required" });
    }

    const response = await fetch(GROQ_BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are a trivia generator for a media-tracking app. Given a list of genres, " +
              "return STRICT JSON only — no prose, no markdown fences — matching exactly this shape: " +
              '{"questions":[{"question":"string","choices":["string","string","string","string"],' +
              '"correctIndex":0}]}. Generate exactly 3 multiple-choice questions with 4 choices each, ' +
              "drawn from trivia about the given genres (notable works, tropes, history, or creators).",
          },
          {
            role: "user",
            content: `Genres: ${selectedGenres.join(", ")}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("[media] Groq error body:", errorBody);
      throw new Error(`Groq responded ${response.status}`);
    }

    const data = await response.json();
    const quiz = JSON.parse(data.choices[0].message.content);
    return res.status(200).json(quiz);
  } catch (err) {
    console.error("[media] quiz generation error:", err.message);
    return res.status(502).json({ error: "quiz generation failed" });
  }
}

/**
 * GET /api/media/recommendations
 * -----------------------------------------------------------------------
 * Generates dynamic, AI-powered movie & book recommendations using Groq.
 * -----------------------------------------------------------------------
 */
async function getRecommendations(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "user not found" });

    const { library = [], profile = {} } = user;
    const mediaFocus = profile?.mediaFocus || "both";
    const selectedGenres = profile?.selectedGenres || [];

    // Map existing items to exclude them from suggestions
    const savedItemIds = new Set(library.map((item) => String(item.itemId)));

    const libraryContext = library.map((item) => ({
      title: item.title,
      type: item.type,
      rating: item.userRating || "Unrated",
      notes: item.reviewNotes || "",
    }));

    const profileContext = {
      mediaFocus,
      favoriteGenres: selectedGenres,
    };

    // 1. Prompt Groq for personalized selections and rationales
    const prompt = `
      You are an expert media recommender. Analyze this user profile and library database:
      Profile: ${JSON.stringify(profileContext)}
      Library: ${JSON.stringify(libraryContext)}

      Recommend exactly 6 movies and 6 books they do not have in their library. 
      For each suggestion, provide a precise, highly-curated "aiReason" (max 12 words) explaining why this matches their taste.

      Return ONLY strict JSON with this exact schema (do not wrap in markdown):
      {
        "movies": [{"title": "string", "aiReason": "string"}],
        "books": [{"title": "string", "aiReason": "string"}]
      }
    `;

    const response = await fetch(GROQ_BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You are a strict JSON media recommendation assistant." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Groq responded ${response.status}`);
    }

    const data = await response.json();
    const aiOutput = JSON.parse(data.choices[0].message.content);

    let finalMovies = [];
    let finalBooks = [];

    // 2. Resolve recommended movie titles with TMDB
    if ((mediaFocus === "screen" || mediaFocus === "both") && aiOutput.movies) {
      for (const movie of aiOutput.movies) {
        try {
          const results = await searchTMDB(movie.title);
          const validMatch = results.find((r) => !savedItemIds.has(String(r.itemId)));
          if (validMatch) {
            finalMovies.push({
              ...validMatch,
              aiReason: movie.aiReason,
            });
          }
        } catch (err) {
          console.error(`[Recommendations] Metadata search failed for: ${movie.title}`);
        }
      }
    }

    // 3. Resolve recommended book titles with Google Books
    if ((mediaFocus === "page" || mediaFocus === "both") && aiOutput.books) {
      for (const book of aiOutput.books) {
        try {
          const results = await searchGoogleBooks(book.title);
          const validMatch = results.find((r) => !savedItemIds.has(String(r.itemId)));
          if (validMatch) {
            finalBooks.push({
              ...validMatch,
              aiReason: book.aiReason,
            });
          }
        } catch (err) {
          console.error(`[Recommendations] Metadata search failed for: ${book.title}`);
        }
      }
    }

    return res.status(200).json({
      movies: finalMovies.slice(0, 6),
      books: finalBooks.slice(0, 6),
    });
  } catch (err) {
    console.error("[media] recommendation generation failed:", err.message);
    return res.status(500).json({ error: "failed to generate recommendations" });
  }
}

module.exports = { searchMedia, generateQuiz, getRecommendations };