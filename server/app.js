import express from "express";
import cors from "cors";

import { PORT } from "./config.js";
import taskRoutes from "./routes/tasks.js";
import userRoutes from "./routes/users.js";

const app = express();

// CORS: only allow the React dev server (any localhost port, in case Vite picks
// 5174 instead of 5173) rather than every website on the internet.
app.use(
  cors({
    origin: (origin, callback) => {
      const allowed =
        !origin || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
      callback(null, allowed);
    },
  })
);
app.use(express.json());

// ROUTES
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);

// ROOT
app.get("/", (req, res) => {
  res.send("Study Planner API running");
});

// Unknown API route
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Central error handler: log the details on the server, but don't leak them to the client
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body is not valid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

// Start listening, except when the tests import the app (they start it themselves
// on a random free port)
if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () =>
    console.log(`Server running on http://localhost:${PORT}`)
  );
}

export default app;
