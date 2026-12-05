const express = require("express");
const pool = require("../db");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT id, roadmap_name, slug FROM roadmap ORDER BY id");
    res.json({ data: result.rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
