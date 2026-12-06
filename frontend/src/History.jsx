import { useEffect, useState } from "react";

const API = "http://localhost:5000";

function IssueList({ title, items, kind }) {
  return (
    <div className={`cmp-block cmp-${kind}`}>
      <h4>{title} ({items.length})</h4>
      {items.length === 0 ? (
        <p className="status">None</p>
      ) : (
        <ul>
          {items.map((i) => (
            <li key={i.issue_id}>
              <strong>{i.rule_id}</strong> ({i.severity})
              <pre>{i.element_html}</pre>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function History({ refreshKey }) {
  const [scans, setScans] = useState([]);
  const [error, setError] = useState("");
  const [compare, setCompare] = useState(null);
  const [cmpError, setCmpError] = useState("");
  const [cmpLoading, setCmpLoading] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/scans`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setScans(data);
          setError("");
        } else {
          setError(data.error || "Could not load history");
        }
      })
      .catch(() => setError("Could not load scan history."));
  }, [refreshKey]);

  async function handleCompare(id) {
    setCmpError("");
    setCompare(null);
    setCmpLoading(true);
    try {
      const res = await fetch(`${API}/api/scans/${id}/compare`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not compare");
      setCompare(data);
    } catch (err) {
      setCmpError(err.message);
    } finally {
      setCmpLoading(false);
    }
  }

  return (
    <section className="history">
      <h2>Scan history</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {!error && scans.length === 0 && <p className="status">No scans saved yet.</p>}

      {scans.length > 0 && (
        <div className="table-wrap">
          <table>
            <caption className="sr-only">Previous scans, newest first</caption>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Website</th>
                <th scope="col">Date</th>
                <th scope="col">Issues</th>
                <th scope="col">Critical</th>
                <th scope="col">Serious</th>
                <th scope="col">Compare</th>
                <th scope="col">Report</th>
              </tr>
            </thead>
            <tbody>
              {scans.map((s) => (
                <tr key={s.scan_id}>
                  <td>{s.scan_id}</td>
                  <td className="url-cell">{s.url}</td>
                  <td>{new Date(s.scanned_at).toLocaleString()}</td>
                  <td>{s.total_issues}</td>
                  <td>{s.critical_count}</td>
                  <td>{s.serious_count}</td>
                  <td>
                    {s.previous_scan_id ? (
                      <button
                        className="small"
                        onClick={() => handleCompare(s.scan_id)}
                        aria-label={`vs #${s.previous_scan_id}: compare scan ${s.scan_id} with scan ${s.previous_scan_id}`}
                      >
                        vs #{s.previous_scan_id}
                      </button>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    <a
                      href={`${API}/api/scans/${s.scan_id}/report`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open PDF report for scan ${s.scan_id} (opens in a new tab)`}
                    >
                      PDF
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div aria-live="polite">
        {cmpLoading && <p className="status">Comparing...</p>}
        {cmpError && <p className="error" role="alert">{cmpError}</p>}
      </div>

      {compare && (
        <section className="compare">
          <h3>
            Scan #{compare.current.scan_id} compared with scan #{compare.previous.scan_id}
          </h3>
          <p className="meta">{compare.current.url}</p>

          <div className="summary">
            <div className="summary-card sev-minor">
              <div className="num">{compare.summary.fixed}</div>
              <div className="label">Fixed</div>
            </div>
            <div className="summary-card sev-moderate">
              <div className="num">{compare.summary.remaining}</div>
              <div className="label">Remaining</div>
            </div>
            <div className="summary-card sev-critical">
              <div className="num">{compare.summary.new}</div>
              <div className="label">New</div>
            </div>
          </div>

          <IssueList title="Fixed issues" items={compare.fixed} kind="fixed" />
          <IssueList title="Remaining issues" items={compare.remaining} kind="remaining" />
          <IssueList title="New issues" items={compare.new} kind="new" />
        </section>
      )}
    </section>
  );
}