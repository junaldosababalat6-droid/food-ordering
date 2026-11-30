// Base URL for the Express API.
// - Local development: http://localhost:3000
// - Production build: uses VITE_API_URL when provided (e.g. a GitHub Actions
//   variable), otherwise falls back to the Render service defined in render.yaml.
const PROD_FALLBACK = "https://food-ordering-api-production-f0c06628.up.railway.app";

export const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? PROD_FALLBACK : "http://localhost:3000");