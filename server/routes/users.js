import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { createUser, findUser } from "../models/userModel.js";
import { JWT_SECRET, TOKEN_EXPIRY } from "../config.js";

const router = express.Router();

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,30}$/;
const MIN_PASSWORD_LENGTH = 8;

// POST /api/users/register
router.post("/register", async (req, res, next) => {
  try {
    const username = (req.body.username || "").trim();
    const password = req.body.password || "";

    const errors = {};
    if (!USERNAME_PATTERN.test(username)) {
      errors.username =
        "Username must be 3-30 characters: letters, numbers or underscores";
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    }
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: "Please fix the errors", errors });
    }

    const existing = await findUser({ username });
    if (existing) {
      return res
        .status(409)
        .json({ error: "That username is already taken", errors: { username: "That username is already taken" } });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUser({ username, password: hashedPassword });

    // Never send the password hash back to the browser
    res.status(201).json({ id: user._id, username: user.username });
  } catch (err) {
    next(err);
  }
});

// POST /api/users/login
router.post("/login", async (req, res, next) => {
  try {
    const username = (req.body.username || "").trim();
    const password = req.body.password || "";

    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Please enter your username and password" });
    }

    const user = await findUser({ username });
    // Same message whether the username or the password is wrong,
    // so an attacker can't use this form to discover which usernames exist
    const valid = user && (await bcrypt.compare(password, user.password));
    if (!valid) {
      return res.status(401).json({ error: "Incorrect username or password" });
    }

    const token = jwt.sign(
      { userId: user._id, username: user.username },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    );

    res.json({ token, user: { id: user._id, username: user.username } });
  } catch (err) {
    next(err);
  }
});

export default router;
