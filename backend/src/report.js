import PDFDocument from "pdfkit";
import { getScanWithIssues, getGuides, compareWithPrevious } from "./db.js";

const ORDER = ["critical", "serious", "moderate", "minor"];
const COLORS = {
  critical: "#b91c1c",
  serious: "#c2410c",
  moderate: "#8a5a00",
  minor: "#1d4ed8",
};

function heading(doc, text) {
  doc.moveDown(0.8).font("Helvetica-Bold").fontSize(13).fillColor("#1f4e79").text(text);
  doc.moveDown(0.3).fillColor("#000000").font("Helvetica").fontSize(10);
}

function code(doc, text) {
  const t = String(text || "").slice(0, 300);
  doc.font("Courier").fontSize(8.5).fillColor("#222222").text(t);
  doc.font("Helvetica").fontSize(10).fillColor("#000000");
}

export async function streamReport(scanId, res) {
  const scan = await getScanWithIssues(scanId);
  if (!scan) return false;

  const guides = await getGuides([...new Set(scan.issues.map((i) => i.rule_id))]);

  let cmp = null;
  if (scan.previous_scan_id) {
    const out = await compareWithPrevious(scanId);
    if (out.status === 200) cmp = out.data.summary;
  }

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="accessable-report-${scanId}.pdf"`);

  const doc = new PDFDocument({
    size: "A4",
    margin: 50,
    info: { Title: "AccessAble Accessibility Report" },
  });
  doc.pipe(res);

  // Title
  doc.font("Helvetica-Bold").fontSize(20).fillColor("#1f4e79").text("AccessAble");
  doc.fontSize(14).text("Website Accessibility Report");
  doc.moveDown(0.5).font("Helvetica").fontSize(10).fillColor("#000000");
  doc.text(`Website: ${scan.url}`);
  doc.text(`Scan ID: ${scan.scan_id}`);
  doc.text(`Scanned on: ${new Date(scan.scanned_at).toLocaleString("en-IN")}`);

  // Summary
  heading(doc, "Summary");
  doc.text(`Total issues found: ${scan.total_issues}`);
  doc.text(
    `Critical: ${scan.critical_count}   Serious: ${scan.serious_count}   ` +
      `Moderate: ${scan.moderate_count}   Minor: ${scan.minor_count}`
  );

  if (cmp) {
    heading(doc, `Improvement since scan #${scan.previous_scan_id}`);
    doc.text(`Fixed: ${cmp.fixed}   Remaining: ${cmp.remaining}   New: ${cmp.new}`);
  }

  // Issues
  heading(doc, "Detected issues");
  if (scan.issues.length === 0) {
    doc.text("No issues were detected by the automated checks.");
  }

  const sorted = [...scan.issues].sort(
    (a, b) => ORDER.indexOf(a.severity) - ORDER.indexOf(b.severity)
  );

  sorted.forEach((issue, n) => {
    if (doc.y > 640) doc.addPage();
    doc.moveDown(0.6);
    doc
      .font("Helvetica-Bold")
      .fontSize(11)
      .fillColor(COLORS[issue.severity] || "#000000")
      .text(`${n + 1}. [${String(issue.severity).toUpperCase()}] ${issue.rule_id}`);
    doc.fillColor("#000000").font("Helvetica").fontSize(10).text(issue.description || "");

    doc.moveDown(0.2).font("Helvetica-Bold").text("Affected element:");
    code(doc, issue.element_html);

    const g = guides[issue.rule_id];
    if (g) {
      doc.moveDown(0.2).font("Helvetica-Bold").text("What this means:");
      doc.font("Helvetica").text(g.simple_explanation);
      doc.moveDown(0.2).font("Helvetica-Bold").text("Why it matters:");
      doc.font("Helvetica").text(g.why_it_matters);
      doc.moveDown(0.2).font("Helvetica-Bold").text("How to fix it:");
      doc.font("Helvetica").text(g.fix_suggestion);
      if (g.example_before) {
        doc.moveDown(0.2).font("Helvetica-Bold").text("Before:");
        code(doc, g.example_before);
      }
      if (g.example_after) {
        doc.moveDown(0.2).font("Helvetica-Bold").text("After:");
        code(doc, g.example_after);
      }
    }
    doc.moveDown(0.4);
  });

  // Disclaimer
  heading(doc, "Important note");
  doc.text(
    "Automated checks cannot find every accessibility problem and do not guarantee " +
      "WCAG compliance. Manual review, such as keyboard and screen reader testing, is still needed. " +
      "This report gives guidance only; you remain responsible for reviewing and applying code changes."
  );

  doc.end();
  return true;
}