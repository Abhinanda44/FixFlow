import { AlertCircle, CheckCircle2, Sparkles } from "lucide-react";
import "./AIAnalysisPanel.css";

export default function AIAnalysisPanel({ result, value, onChange }) {
  if (!result) return null;
  const update = (key, next) => onChange?.({ ...value, [key]: next });
  return (
    <section className="ai-analysis">
      <div className="ai-title">
        <span>
          <Sparkles size={16} />
        </span>
        <div>
          <b>FixFlow intake assist</b>
          <small>
            Intake suggestions ·{" "}
            {result.confidence || "review suggestions before submitting"}
          </small>
        </div>
      </div>
      <div className="ai-suggestion-grid">
        <label>
          <span>Suggested category</span>
          <select
            className="select"
            value={value?.category || result.category}
            onChange={(event) => update("category", event.target.value)}
          >
            {[
              "Electrical",
              "Plumbing",
              "HVAC / Air Conditioning",
              "Furniture",
              "IT / Network",
              "Cleaning",
              "Safety",
              "Other",
            ].map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Suggested urgency</span>
          <select
            className="select"
            value={value?.priority || result.urgency}
            onChange={(event) => update("priority", event.target.value)}
          >
            {["Low", "Normal", "High", "Urgent"].map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="ai-urgency-note">
        <b>Possible urgency indicator</b>
        <span>{result.detail}</span>
      </div>
      <div className="ai-extracted">
        <b>Location / asset details</b>
        <span>
          {result.extractedLocation}
          {value?.asset ? ` · ${value.asset}` : ""}
        </span>
      </div>
      <div className="ai-two-col">
        <div>
          <h4>Possible next questions</h4>
          {result.questions.map((question) => (
            <div className="ai-line" key={question}>
              <CheckCircle2 size={13} />
              {question}
            </div>
          ))}
        </div>
        <div>
          <h4>Information to add</h4>
          {result.missing.length ? (
            result.missing.map((item) => (
              <div className="ai-line missing" key={item}>
                <AlertCircle size={13} />
                {item}
              </div>
            ))
          ) : (
            <div className="ai-line">
              <CheckCircle2 size={13} />
              Key details are present
            </div>
          )}
        </div>
      </div>
      <div className="ai-disclaimer">
        Suggestions are generated in your browser from the details you enter
        and may be incomplete. You control the final details and priority.
      </div>
    </section>
  );
}
