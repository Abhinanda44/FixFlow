import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import "./StatCard.css";
export default function StatCard({
  label,
  value,
  change,
  icon: Icon,
  tone = "blue",
  footnote,
}) {
  return (
    <article className="stat-card card">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon stat-${tone}`}>
          <Icon size={17} />
        </span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">
        {change && (
          <span
            className={change.startsWith("-") ? "change-down" : "change-up"}
          >
            {change.startsWith("-") ? (
              <ArrowDownRight size={13} />
            ) : (
              <ArrowUpRight size={13} />
            )}{" "}
            {change}
          </span>
        )}
        {footnote && <span>{footnote}</span>}
      </div>
    </article>
  );
}
