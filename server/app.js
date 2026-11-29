import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import menuRoutes from "./routes/menu.js";
import orderRoutes from "./routes/orders.js";
import noteRoutes from "./routes/notes.js";
import aiRoutes from "./routes/ai.js";

const app = express();

// CORS is open for the demo so the GitHub Pages web app and the Expo mobile app
// (which sends no fixed Origin) can both reach this API. Mutating routes are
// still protected by JWT, so the open CORS only affects the browser, not who is
// allowed to write data.
app.use(cors());
app.use(express.json({ limit: "16kb" }));

app.get("/health", (req, res) => {
  return res.json({ status: "ok" });
});

app.use("/api", authRoutes);
app.use("/api", menuRoutes);
app.use("/api", orderRoutes);
app.use("/api", noteRoutes);
app.use("/api", aiRoutes);

app.use((req, res) => {
  return res.status(404).json({ error: "Not found." });
});

// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  console.error(error);
  return res.status(500).json({ error: "An unexpected server error occurred." });
});

export default app;