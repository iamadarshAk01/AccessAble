import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { scanUrl } from "./scanner.js";
import {
  saveScan,
  getHistory,
  getScanWithIssues,
  compareWithPrevious,
  getGuides,
} from "./db.js";
import { streamReport } from "./report.js";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());

// serves your test pages at http://localhost:5000/test-pages/bad.html
app.use("/test-pages", express.static(path.join(__dirname, "..", "test-pages")));

// localhost is allowed only while developing, so you can scan your test pages
const ALLOW_LOCAL = process.env.NODE_ENV !== "production";

function isSafeUrl(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    const h = u.hostname;
    const isPrivate =
      h === "localhost" || h === "127.0.0.1" || h === "0.0.0.0" ||
      /^10\./.test(h) || /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h);
    return ALLOW_LOCAL || !isPrivate;
  } catch {
    return false;
  }
}

app.post("/api/scan", async (req, res) => {
  const { url } = req.body;
  if (!isSafeUrl(url)) {
    return res.status(400).json({ error: "Enter a valid public http/https URL" });
  }
  try {
    const result = await scanUrl(url);
    const saved = await saveScan(result);
    const guides = await getGuides([...new Set(result.issues.map((i) => i.ruleId))]);
    result.issues = result.issues.map((i) => ({ ...i, guide: guides[i.ruleId] || null }));
    res.json({ ...result, ...saved });
  } catch (err) {
    res.status(500).json({ error: "Could not scan this page: " + err.message });
  }
});

app.get("/api/scans", async (req, res) => {
  try {
    res.json(await getHistory());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/scans/:id", async (req, res) => {
  try {
    const scan = await getScanWithIssues(Number(req.params.id));
    if (!scan) return res.status(404).json({ error: "Scan not found" });
    res.json(scan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/scans/:id/compare", async (req, res) => {
  try {
    const out = await compareWithPrevious(Number(req.params.id));
    if (out.error) return res.status(out.status).json({ error: out.error });
    res.json(out.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/api/scans/:id/report", async (req, res) => {
  try {
    const ok = await streamReport(Number(req.params.id), res);
    if (!ok) res.status(404).json({ error: "Scan not found" });
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
    else res.end();
  }
});
app.listen(5000, (err) => {
  if (err) {
    console.error("Could not start server:", err);
    process.exit(1);
  }
  console.log("API running on http://localhost:5000");
});