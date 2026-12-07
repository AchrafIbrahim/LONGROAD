const path = require("path");
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const pool = require("./db");
const projectsRouter = require("./routes/projects");
const roadmapsRouter = require("./routes/roadmaps");

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "127.0.0.1";

const strictHelmet = helmet();

const projectsHelmet = helmet({
  contentSecurityPolicy: {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      "script-src": ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"],
      "script-src-attr": ["'unsafe-inline'"],
      "img-src": ["'self'", "data:", "https:"],
    },
  },
});

app.use((req, res, next) => {
  if (req.path.startsWith("/projects/")) {
    return projectsHelmet(req, res, next);
  }
  return strictHelmet(req, res, next);
});

app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 1000,
    limit: 100,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  }),
);

app.use("/api/projects", projectsRouter);
app.use("/api/roadmaps", roadmapsRouter);
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Endpoint tidak ditemukan" });
});

app.use(express.static(path.join(__dirname, "..", "public")));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan pada server" });
});

pool
  .query("SELECT 1")
  .then(() => {
    app.listen(PORT, HOST, () => {
      console.log(`Server running in http://${HOST}:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Gagal terhubung ke database:", err.message);
    process.exit(1);
  });
