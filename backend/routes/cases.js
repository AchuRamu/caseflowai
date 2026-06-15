// routes/cases.js — Save, list, fetch, archive cases
const express = require("express");
const pool = require("../db");

const router = express.Router();

// GET /api/cases — list all cases for this user
router.get("/", async (req, res) => {
  try {
    const { status = "active", limit = 20, offset = 0 } = req.query;
    const result = await pool.query(
      `SELECT id, title, summary, flags, status, created_at, updated_at
       FROM cases
       WHERE user_id = $1 AND status = $2
       ORDER BY created_at DESC
       LIMIT $3 OFFSET $4`,
      [req.user.id, status, parseInt(limit), parseInt(offset)]
    );
    res.json({ cases: result.rows });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch cases." });
  }
});

// GET /api/cases/:id — get full case detail
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM cases WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Case not found." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch case." });
  }
});

// PATCH /api/cases/:id — update title or status
router.patch("/:id", async (req, res) => {
  try {
    const { title, status } = req.body;
    const result = await pool.query(
      `UPDATE cases SET
         title = COALESCE($1, title),
         status = COALESCE($2, status),
         updated_at = NOW()
       WHERE id = $3 AND user_id = $4
       RETURNING id, title, status, updated_at`,
      [title, status, req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Case not found." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to update case." });
  }
});

// DELETE /api/cases/:id — hard delete
router.delete("/:id", async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM cases WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete case." });
  }
});

module.exports = router;
