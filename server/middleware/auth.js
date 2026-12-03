import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";

// Checks the JWT sent in the Authorization header.
// On success the decoded token ({ userId, username }) is attached to req.user,
// so every route after this middleware knows WHO is making the request.
export const authenticate = (req, res, next) => {
  const header = req.headers.authorization || "";

  // Accept both "Bearer <token>" (the usual convention) and a bare token
  const token = header.startsWith("Bearer ") ? header.slice(7) : header;

  if (!token) {
    return res.status(401).json({ error: "Please log in to continue" });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    // 401 (not 400) so the front end knows to send the user back to the login page
    res
      .status(401)
      .json({ error: "Your session has expired, please log in again" });
  }
};
