import express from "express";
import { pool } from "../db.js";
import { auth } from "./auth.js";

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const [[user]] = await pool.query(
      "SELECT id, name, email, initials FROM users WHERE id = ?",
      [req.user.id]
    );

    const [reviews] = await pool.query(
      `
      SELECT
        r.id,
        r.apt_id AS aptId,
        r.user_id AS userId,
        a.name AS apartmentName,
        r.rating,
        r.body,
        r.created AS date,
        r.image_url AS imageUrl
      FROM reviews r
      JOIN apartments a ON r.apt_id = a.id
      WHERE r.user_id = ?
      ORDER BY r.created DESC, r.id DESC
      `,
      [req.user.id]
    );

    const [comments] = await pool.query(
      `
      SELECT
        c.id,
        c.review_id AS reviewId,
        c.user_id AS userId,
        c.body,
        c.created AS date
      FROM comments c
      WHERE c.user_id = ?
      ORDER BY c.created DESC, c.id DESC
      `,
      [req.user.id]
    );

    res.json({
      user,
      reviews,
      comments,
    });
  } catch {
    res.status(500).json({ error: "Could not load profile" });
  }
});

export default router;