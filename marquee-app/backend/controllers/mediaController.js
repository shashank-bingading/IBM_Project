const OpenAI = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const GOOGLE_BOOKS_BASE_URL = "https://www.googleapis.com/books/v1/volumes";

/**
 * GET /api/media/search?query=...&type=movie|book
 * -----------------------------------------------------------------------
 * Thin proxy over TMDB (movies/shows) and the Google Books API, normalized
 * into a single shape the frontend can render regardless of source.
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
 * Generates 3 multiple-choice trivia questions from the user's genre
 * taste profile via OpenAI (gpt-4o-mini), returned as strict JSON.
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

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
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
    });

    const quiz = JSON.parse(completion.choices[0].message.content);
    return res.status(200).json(quiz);
  } catch (err) {
    console.error("[media] quiz generation error:", err.message);
    return res.status(502).json({ error: "quiz generation failed" });
  }
}

module.exports = { searchMedia, generateQuiz };
