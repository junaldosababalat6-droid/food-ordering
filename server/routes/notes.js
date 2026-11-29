import { Router } from "express";
import db from "../db.js";
import { requireAuth } from "../middleware.js";

const router = Router();

function parseNoteId(value) {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

// Notes are scoped to the logged-in user, demonstrating that user data is
// separated by the JWT identity.
router.get("/notes", requireAuth, (req, res) => {
  const notes = db.prepare("SELECT id, title, content FROM notes WHERE user_id = ? ORDER BY id DESC").all(req.user.id);
  return res.json(notes);
});

router.get("/notes/:id", requireAuth, (req, res) => {
  const id = parseNoteId(req.params.id);
  const note = id && db.prepare("SELECT id, title, content FROM notes WHERE id = ? AND user_id = ?").get(id, req.user.id);
  if (!note) return res.status(404).json({ error: "Note not found." });
  return res.json(note);
});

router.post("/notes", requireAuth, (req, res) => {
  const { title, content = "" } = req.body || {};
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "`title` is required." });
  }
  if (typeof content !== "string") {
    return res.status(400).json({ error: "`content` must be a string." });
  }

  const result = db.prepare("INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)")
    .run(req.user.id, title.trim(), content.trim());
  const note = db.prepare("SELECT id, title, content FROM notes WHERE id = ?").get(Number(result.lastInsertRowid));
  return res.status(201).json(note);
});

router.put("/notes/:id", requireAuth, (req, res) => {
  const id = parseNoteId(req.params.id);
  const { title, content = "" } = req.body || {};
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "`title` is required." });
  }
  if (typeof content !== "string") {
    return res.status(400).json({ error: "`content` must be a string." });
  }
  if (!id) return res.status(404).json({ error: "Note not found." });

  const result = db.prepare("UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?")
    .run(title.trim(), content.trim(), id, req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: "Note not found." });

  const note = db.prepare("SELECT id, title, content FROM notes WHERE id = ?").get(id);
  return res.json(note);
});

router.delete("/notes/:id", requireAuth, (req, res) => {
  const id = parseNoteId(req.params.id);
  if (!id) return res.status(404).json({ error: "Note not found." });

  const result = db.prepare("DELETE FROM notes WHERE id = ? AND user_id = ?").run(id, req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: "Note not found." });

  return res.json({ message: "Note deleted." });
});

export default router;