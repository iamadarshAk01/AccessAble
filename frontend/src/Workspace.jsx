import { useState } from "react";
import { suggestFix } from "./suggest.js";

export default function Workspace({ issue, index }) {
  const original = issue.element;
  const auto = suggestFix(issue.ruleId, original);
  const initial =
    auto && auto !== original ? auto : issue.guide?.example_after || original;

  const [code, setCode] = useState(initial);
  const [copied, setCopied] = useState(false);
  const fieldId = `ws-code-${index}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="workspace">
      <h4>Correction workspace</h4>
      <div className="ws-grid">
        <div>
          <p className="ws-title">Original code</p>
          <pre>{original}</pre>
        </div>
        <div>
          <label htmlFor={fieldId} className="ws-title">Suggested code (you can edit it)</label>
          <textarea
            id={fieldId}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
          />
        </div>
      </div>
      <div className="ws-actions">
        <button type="button" className="small" onClick={handleCopy}>
          {copied ? "Copied!" : "Copy suggested code"}
        </button>
        <button type="button" className="small secondary" onClick={() => setCode(initial)}>
          Reset
        </button>
      </div>
      <p className="ws-note">
        Suggestions are starting points. Replace the placeholder text, review the
        change and apply it in your own code.
      </p>
    </div>
  );
}