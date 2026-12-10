import { Check, Circle, Clock3 } from "lucide-react";
import "./RequestTimeline.css";
export default function RequestTimeline({ updates = [] }) {
  return (
    <div className="request-timeline">
      {updates.map((item, index) => (
        <div className="timeline-item" key={`${item.label}-${index}`}>
          <span
            className={`timeline-node ${index === updates.length - 1 ? "current" : ""}`}
          >
            {index < updates.length - 1 ? (
              <Check size={11} />
            ) : (
              <Circle size={8} />
            )}
          </span>
          <div className="timeline-copy">
            <div className="timeline-row">
              <b>{item.label}</b>
              <time>
                <Clock3 size={11} />
                {item.date}
              </time>
            </div>
            <p>{item.note}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
