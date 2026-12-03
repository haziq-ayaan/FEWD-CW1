// Central configuration.
// Values come from environment variables (loaded from a .env file by dotenv in app.js)
// with safe development fallbacks, so the app still runs after a plain `npm install`.
// In production JWT_SECRET must be set - the fallback is for local development only.
import "dotenv/config";

export const PORT = process.env.PORT || 3000;

export const JWT_SECRET =
  process.env.JWT_SECRET || "dev-only-secret-change-me-in-production";

// How long a login lasts before the user has to sign in again
export const TOKEN_EXPIRY = process.env.TOKEN_EXPIRY || "2h";
