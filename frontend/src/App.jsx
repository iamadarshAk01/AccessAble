import { useState } from "react";
import "./App.css";

const API = "http://localhost:5000";
const LEVELS = ["critical", "serious", "moderate", "minor"];

export default function App() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function handleScan(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    let target = url.trim();
    if (!target) {
      setError("Please enter a website URL.");
      return;
    }
    if (!/^https?:\/\//i.test(target)) target = "https://" + target;

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scan failed");
      setResult(data);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot reach the AccessAble server. Is the backend running?"
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  const issues = result
    ? [...result.issues].sort(
        (a, b) => LEVELS.indexOf(a.severity) - LEVELS.indexOf(b.severity)
      )
    : [];

  return (
    <main className="container">
      <header>
        <h1>AccessAble</h1>
        <p>Check a website for accessibility problems and learn how to fix them.</p>
      </header>

      <form className="scan-form" onSubmit={handleScan}>
        <div className="field">
          <label htmlFor="url">Website URL</label>
          <input
            id="url"
            type="text"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Scanning..." : "Scan website"}
        </button>
      </form>

      <div aria-live="polite">
        {loading && <p className="status">Scanning the page, please wait...</p>}
        {error && <p className="error" role="alert">{error}</p>}
      </div>

      {result && (
        <section className="results">
          <h2>Scan results</h2>
          <p className="meta">
            {result.url} · {new Date(result.scannedAt).toLocaleString()} ·{" "}
            {result.totalIssues} issue(s) found
          </p>

          <div className="summary">
            {LEVELS.map((lvl) => (
              <div key={lvl} className={`summary-card sev-${lvl}`}>
                <div className="num">{result.summary[lvl]}</div>
                <div className="label">{lvl}</div>
              </div>
            ))}
          </div>

          {issues.length === 0 && (
            <p className="clean">
              No issues were detected by the automated checks. Manual review is still needed.
            </p>
          )}

          {issues.map((issue, i) => (
            <article className="issue" key={i}>
              <span className={`badge ${issue.severity}`}>{issue.severity}</span>
              <span className="rule">{issue.ruleId}</span>
              <h3>{issue.description}</h3>
              <pre>{issue.element}</pre>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}