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