import axios from "axios";

/**
 * api
 * -----------------------------------------------------------------------
 * Shared axios instance for all backend calls. Base URL comes from
 * VITE_API_URL (set in .env), falling back to localhost for local dev.
 * The auth token is attached automatically once setAuthToken() is called
 * after login/signup.
 * -----------------------------------------------------------------------
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// Restore token on page load if one was saved from a previous session.
const savedToken = localStorage.getItem("marquee_token");
if (savedToken) setAuthToken(savedToken);

export default api;
