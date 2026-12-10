export function formatDate(
  value,
  options = { month: "short", day: "numeric", year: "numeric" },
) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", options).format(date);
}
export function relativeDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || "—";
  const days = Math.round((date - new Date()) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  return formatDate(date);
}
