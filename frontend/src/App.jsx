import { useState } from "react";
import "./App.css";
import History from "./History.jsx";
import Workspace from "./Workspace.jsx";

const API = "http://localhost:5000";
const LEVELS = ["critical", "serious", "moderate", "minor"];

export default function App() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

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
      setRefreshKey((k) => k + 1);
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

              {issue.guide && (
                <div className="guide">
                  <h4>What this means</h4>
                  <p>{issue.guide.simple_explanation}</p>

                  <h4>Why it matters</h4>
                  <p>{issue.guide.why_it_matters}</p>

                  <h4>How to fix it</h4>
                  <p>{issue.guide.fix_suggestion}</p>

                  {(issue.guide.example_before || issue.guide.example_after) && (
                    <div className="code-pair">
                      <div>
                        <p className="code-label before">Before</p>
                        <pre>{issue.guide.example_before}</pre>
                      </div>
                      <div>
                        <p className="code-label after">After</p>
                        <pre>{issue.guide.example_after}</pre>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <details className="ws-details">
                <summary>Open correction workspace</summary>
                <Workspace issue={issue} index={i} />
              </details>

              <p>
                <a href={issue.helpUrl} target="_blank" rel="noreferrer">
                  Learn more about this rule (opens in a new tab)
                </a>
              </p>
            </article>
          ))}

          <p className="note">
            Automated checks cannot find every accessibility problem. Manual
            review is still needed.
          </p>
        </section>
      )}

      <History refreshKey={refreshKey} />
    </main>
  );
}