import "dotenv/config";
import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 5,
});

// Saves one scan and all its issues. Links it to the previous scan of the same URL.
export async function saveScan(result) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [prev] = await conn.query(
      "SELECT scan_id FROM scans WHERE url = ? ORDER BY scan_id DESC LIMIT 1",
      [result.url]
    );
    const previousScanId = prev.length ? prev[0].scan_id : null;

    const s = result.summary;
    const [ins] = await conn.query(
      `INSERT INTO scans
       (url, scanned_at, total_issues, critical_count, serious_count, moderate_count, minor_count, previous_scan_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [result.url, new Date(result.scannedAt), result.totalIssues,
       s.critical, s.serious, s.moderate, s.minor, previousScanId]
    );
    const scanId = ins.insertId;

    if (result.issues.length > 0) {
      const rows = result.issues.map((i) => [
        scanId, i.ruleId, i.severity, i.description, i.helpUrl,
        i.wcag.join(","), i.element, i.selector,
      ]);
      await conn.query(
        `INSERT INTO issues
         (scan_id, rule_id, severity, description, help_url, wcag_tags, element_html, selector)
         VALUES ?`,
        [rows]
      );
    }

    await conn.commit();
    return { scanId, previousScanId };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function getHistory() {
  const [rows] = await pool.query(
    `SELECT scan_id, url, scanned_at, total_issues, critical_count,
            serious_count, moderate_count, minor_count, previous_scan_id
     FROM scans ORDER BY scan_id DESC LIMIT 50`
  );
  return rows;
}

export async function getScanWithIssues(scanId) {
  const [scans] = await pool.query("SELECT * FROM scans WHERE scan_id = ?", [scanId]);
  if (scans.length === 0) return null;
  const [issues] = await pool.query(
    "SELECT * FROM issues WHERE scan_id = ? ORDER BY issue_id",
    [scanId]
  );
  return { ...scans[0], issues };
}

// Compares a scan with the previous scan of the same URL
export async function compareWithPrevious(scanId) {
  const current = await getScanWithIssues(scanId);
  if (!current) return { status: 404, error: "Scan not found" };
  if (!current.previous_scan_id) {
    return { status: 400, error: "No earlier scan of this URL to compare with" };
  }
  const previous = await getScanWithIssues(current.previous_scan_id);

  const key = (i) => `${i.rule_id}|${i.selector}|${i.element_html}`;
  const prevKeys = new Set(previous.issues.map(key));
  const currKeys = new Set(current.issues.map(key));

  const fixed = previous.issues.filter((i) => !currKeys.has(key(i)));
  const remaining = current.issues.filter((i) => prevKeys.has(key(i)));
  const added = current.issues.filter((i) => !prevKeys.has(key(i)));

  const { issues: _a, ...currentInfo } = current;
  const { issues: _b, ...previousInfo } = previous;

  return {
    status: 200,
    data: {
      current: currentInfo,
      previous: previousInfo,
      summary: { fixed: fixed.length, remaining: remaining.length, new: added.length },
      fixed,
      remaining,
      new: added,
    },
  };
}

// Returns { ruleId: guide } for the given rule ids
export async function getGuides(ruleIds) {
  if (ruleIds.length === 0) return {};
  const [rows] = await pool.query(
    "SELECT * FROM rule_guides WHERE rule_id IN (?)",
    [ruleIds]
  );
  const map = {};
  for (const r of rows) map[r.rule_id] = r;
  return map;
}