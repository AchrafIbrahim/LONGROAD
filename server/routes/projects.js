const express = require("express");
const pool = require("../db");

const router = express.Router();
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function parsePositiveInt(value, fallback, max) {
  const n = Number.parseInt(value, 10);
  if (!Number.isInteger(n) || n < 1) return fallback;
  return Math.min(n, max);
}

router.get("/", async (req, res, next) => {
  try {
    const page = parsePositiveInt(req.query.page, 1, 10000);
    const limit = parsePositiveInt(req.query.limit, 12, 50);
    const offset = (page - 1) * limit;

    const rawSearch = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
    const searchPattern = rawSearch ? `%${rawSearch.replace(/[\\%_]/g, "\\$&")}%` : null;

    let roadmap = null;
    if (req.query.roadmap !== undefined) {
      if (typeof req.query.roadmap !== "string" || !SLUG_RE.test(req.query.roadmap)) {
        return res.status(400).json({ error: "Parameter roadmap tidak valid" });
      }
      roadmap = req.query.roadmap;
    }

    const where = `
      WHERE p.is_published = TRUE
        AND ($1::text IS NULL OR p.project_title ILIKE $1 OR p.project_desc ILIKE $1)
        AND ($2::text IS NULL OR r.slug = $2)
    `;
    const filterParams = [searchPattern, roadmap];

    const [rows, count] = await Promise.all([
      pool.query(
        `SELECT p.id, p.project_title, p.slug, p.project_desc, p.project_img,
                p.project_difficulty, p.project_path, p.created_at,
                r.roadmap_name, r.slug AS roadmap_slug
           FROM projects p
           JOIN roadmap r ON r.id = p.roadmap_id
           ${where}
          ORDER BY p.sort_order, p.id
          LIMIT $3 OFFSET $4`,
        [...filterParams, limit, offset],
      ),
      pool.query(
        `SELECT COUNT(*)::int AS total
           FROM projects p
           JOIN roadmap r ON r.id = p.roadmap_id
           ${where}`,
        filterParams,
      ),
    ]);

    const total = count.rows[0].total;
    res.json({
      data: rows.rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
