import { Check, Sparkles } from "lucide-react";
import "./TechnicianRecommendation.css";
export function recommendationScore(tech, category) {
  const hasSkill = tech.skills?.some(
    (skill) =>
      skill.toLowerCase() === category?.toLowerCase() ||
      category
        ?.toLowerCase()
        .includes(skill.toLowerCase().replace(" / network", "")),
  );
  return Math.min(
    98,
    (hasSkill ? 87 : 68) +
      Math.max(
        0,
        12 - Math.round((tech.active / Math.max(1, tech.capacity)) * 12),
      ) +
      (tech.availability === "Available" ? 6 : 0),
  );
}
export default function TechnicianRecommendation({
  technicians = [],
  category,
  selected,
  onSelect,
}) {
  return (
    <div className="recommend-list">
      <div className="recommend-note">
        <Sparkles size={13} />
        Suggestions use skill fit, availability, and active workload.
      </div>
      {technicians.length ? (
        technicians.map((tech) => {
          const score = recommendationScore(tech, category);
          const skill = tech.skills.some(
            (item) =>
              category
                ?.toLowerCase()
                .includes(item.toLowerCase().replace(" / network", "")) ||
              item.toLowerCase() === category?.toLowerCase(),
          );
          return (
            <button
              type="button"
              key={tech.id}
              className={`recommend-card ${selected === tech.id ? "selected" : ""}`}
              onClick={() => onSelect?.(tech.id)}
            >
              <span className="avatar">{tech.initials}</span>
              <span className="recommend-person">
                <b>{tech.name}</b>
                <small>{tech.skills.join(" · ")}</small>
                <em>
                  {skill ? "Category skill match" : "General maintenance fit"} ·{" "}
                  {tech.availability} · {tech.active}/{tech.capacity} active
                </em>
              </span>
              <span className="recommend-score">
                <b>{score}%</b>
                <small>fit</small>
              </span>
              {selected === tech.id && (
                <Check className="recommend-check" size={15} />
              )}
            </button>
          );
        })
      ) : (
        <p className="recommend-empty">
          No technicians are available to recommend yet.
        </p>
      )}
    </div>
  );
}
