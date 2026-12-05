import { useEffect, useState } from "react";

const API = "http://localhost:5000";

export default function History({ refreshKey }) {
  const [scans, setScans] = useState([]);
  const [error, setError] = useState("");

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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}