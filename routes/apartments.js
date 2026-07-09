import express from "express";
import { pool } from "../db.js";
import { auth } from "./auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        a.id,
        a.name,
        a.address,
        a.neighbourhood,
        a.landlord,
        a.units,
        a.built,
        a.image_url AS imageUrl,
        COALESCE(stats.rating, 0) AS rating,
        COALESCE(stats.reviews, 0) AS reviews
      FROM apartments a
      LEFT JOIN (
        SELECT
          apt_id,
          ROUND(AVG(rating), 1) AS rating,
          COUNT(id) AS reviews
        FROM reviews
        GROUP BY apt_id
      ) stats ON stats.apt_id = a.id
      ORDER BY rating DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error("GET /api/apartments error:", error);
    res.status(500).json({ error: "Could not load apartments" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [[apartment]] = await pool.query(
      `
      SELECT
        a.id,
        a.name,
        a.address,
        a.neighbourhood,
        a.landlord,
        a.units,
        a.built,
        a.image_url AS imageUrl,
        COALESCE(stats.rating, 0) AS rating,
        COALESCE(stats.reviews, 0) AS reviews
      FROM apartments a
      LEFT JOIN (
        SELECT
          apt_id,
          ROUND(AVG(rating), 1) AS rating,
          COUNT(id) AS reviews
        FROM reviews
        GROUP BY apt_id
      ) stats ON stats.apt_id = a.id
      WHERE a.id = ?
      `,
      [req.params.id]
    );

    if (!apartment) {
      return res.status(404).json({ error: "Apartment not found" });
    }

    res.json(apartment);
  } catch (error) {
    console.error("GET /api/apartments/:id error:", error);
    res.status(500).json({ error: "Could not load apartment" });
  }
});

router.get("/:id/reviews", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT
        r.id,
        r.apt_id AS aptId,
        r.user_id AS userId,
        u.name AS author,
        r.rating,
        r.body,
        r.created AS date,
        r.image_url AS imageUrl
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.apt_id = ?
      ORDER BY r.created DESC, r.id DESC
      `,
      [req.params.id]
    );

    res.json(rows);
  } catch (error) {
    console.error("GET /api/apartments/:id/reviews error:", error);
    res.status(500).json({ error: "Could not load reviews" });
  }
});

router.post("/:id/reviews", auth, async (req, res) => {
  try {
    const { rating, body, imageUrl = null } = req.body;

    if (!rating || !body || rating < 1 || rating > 5) {
      return res
        .status(400)
        .json({ error: "Rating and review body are required" });
    }

    const [result] = await pool.query(
      `
      INSERT INTO reviews (apt_id, user_id, rating, body, created, image_url)
      VALUES (?, ?, ?, ?, CURDATE(), ?)
      `,
      [req.params.id, req.user.id, rating, body, imageUrl]
    );

    res.status(201).json({
      id: result.insertId,
      aptId: Number(req.params.id),
      userId: req.user.id,
      rating,
      body,
      date: new Date().toISOString().slice(0, 10),
      imageUrl,
    });
  } catch (error) {
    console.error("POST /api/apartments/:id/reviews error:", error);
    res.status(500).json({ error: "Could not add review" });
  }
});

router.put("/reviews/:id", auth, async (req, res) => {
  try {
    const [[review]] = await pool.query(
      "SELECT user_id FROM reviews WHERE id = ?",
      [req.params.id]
    );

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    if (review.user_id !== req.user.id) {
      return res.status(403).json({ error: "Not your review" });
    }

    const { rating, body } = req.body;

    if (!rating || !body || rating < 1 || rating > 5) {
      return res
        .status(400)
        .json({ error: "Valid rating and review body are required" });
    }

    await pool.query("UPDATE reviews SET rating = ?, body = ? WHERE id = ?", [
      rating,
      body,
      req.params.id,
    ]);

    res.json({ ok: true });
  } catch (error) {
    console.error("PUT /api/apartments/reviews/:id error:", error);
    res.status(500).json({ error: "Could not update review" });
  }
});

router.delete("/reviews/:id", auth, async (req, res) => {
  try {
    const [[review]] = await pool.query(
      "SELECT user_id FROM reviews WHERE id = ?",
      [req.params.id]
    );

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    if (review.user_id !== req.user.id) {
      return res.status(403).json({ error: "Not your review" });
    }

    await pool.query("DELETE FROM reviews WHERE id = ?", [req.params.id]);

    res.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/apartments/reviews/:id error:", error);
    res.status(500).json({ error: "Could not delete review" });
  }
});

router.post("/reviews/:id/comments", auth, async (req, res) => {
  try {
    const { body } = req.body;

    if (!body) {
      return res.status(400).json({ error: "Comment body is required" });
    }

    const [result] = await pool.query(
      `
      INSERT INTO comments (review_id, user_id, body, created)
      VALUES (?, ?, ?, CURDATE())
      `,
      [req.params.id, req.user.id, body]
    );

    res.status(201).json({
      id: result.insertId,
      reviewId: Number(req.params.id),
      userId: req.user.id,
      body,
      date: new Date().toISOString().slice(0, 10),
    });
  } catch (error) {
    console.error("POST /api/apartments/reviews/:id/comments error:", error);
    res.status(500).json({ error: "Could not add comment" });
  }
});

export default router;
