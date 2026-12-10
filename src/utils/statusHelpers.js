export const roleHome = {
  admin: "/admin/dashboard",
  manager: "/manager/dashboard",
  technician: "/technician/dashboard",
  requester: "/requester/dashboard",
};

export const roleLabel = {
  admin: "Administrator",
  manager: "Facility Manager",
  technician: "Technician",
  requester: "Requester",
};

export const roles = ["admin", "manager", "technician", "requester"];

const statusLabels = {
  awaiting_review: "Awaiting review",
  approved: "Approved",
  assigned: "Assigned",
  accepted: "Accepted",
  in_progress: "In progress",
  on_hold: "On hold",
  completed: "Completed",
  rejected: "Rejected",
};

const priorityLabels = {
  low: "Low",
  medium: "Normal",
  high: "High",
  urgent: "Urgent",
};

const availabilityLabels = {
  available: "Available",
  on_job: "On job",
  unavailable: "Unavailable",
};

const assetStatusLabels = {
  operational: "Operational",
  needs_repair: "Needs repair",
  under_maintenance: "Under maintenance",
  out_of_service: "Out of service",
};

const categoryLabels = {
  electrical: "Electrical",
  plumbing: "Plumbing",
  hvac: "HVAC / Air Conditioning",
  hvac_air_conditioning: "HVAC / Air Conditioning",
  air_conditioning: "HVAC / Air Conditioning",
  furniture: "Furniture",
  it_network: "IT / Network",
  it__network: "IT / Network",
  network: "IT / Network",
  cleaning: "Cleaning",
  safety: "Safety",
  other: "Other",
  general: "General repairs",
  general_repairs: "General repairs",
};

export function normalizeKey(value = "") {
  return String(value).trim().toLowerCase().replace(/[\s-]+/g, "_");
}

export function statusLabel(value = "") {
  const key = normalizeKey(value);
  if (statusLabels[key]) return statusLabels[key];
  const match = Object.entries(statusLabels).find(
    ([, label]) => label.toLowerCase() === String(value).toLowerCase(),
  );
  return match ? match[1] : value || "Unknown";
}

export function statusValue(value = "") {
  const key = normalizeKey(value);
  if (statusLabels[key]) return key;
  const match = Object.entries(statusLabels).find(
    ([, label]) => label.toLowerCase() === String(value).toLowerCase(),
  );
  return match ? match[0] : key;
}

export function priorityLabel(value = "") {
  const key = normalizeKey(value);
  if (priorityLabels[key]) return priorityLabels[key];
  const match = Object.entries(priorityLabels).find(
    ([, label]) => label.toLowerCase() === String(value).toLowerCase(),
  );
  return match ? match[1] : value || "Normal";
}

export function priorityValue(value = "") {
  const key = normalizeKey(value);
  if (priorityLabels[key]) return key;
  const match = Object.entries(priorityLabels).find(
    ([, label]) => label.toLowerCase() === String(value).toLowerCase(),
  );
  return match ? match[0] : key;
}

export function availabilityLabel(value = "") {
  const key = normalizeKey(value);
  if (availabilityLabels[key]) return availabilityLabels[key];
  const match = Object.entries(availabilityLabels).find(
    ([, label]) => label.toLowerCase() === String(value).toLowerCase(),
  );
  return match ? match[1] : value || "Available";
}

export function availabilityValue(value = "") {
  const key = normalizeKey(value);
  if (availabilityLabels[key]) return key;
  const match = Object.entries(availabilityLabels).find(
    ([, label]) => label.toLowerCase() === String(value).toLowerCase(),
  );
  return match ? match[0] : key;
}

export function assetStatusLabel(value = "") {
  const key = normalizeKey(value);
  if (assetStatusLabels[key]) return assetStatusLabels[key];
  const match = Object.entries(assetStatusLabels).find(
    ([, label]) => label.toLowerCase() === String(value).toLowerCase(),
  );
  if (match) return match[1];
  return value ? humanize(value) : "Operational";
}

export function assetStatusValue(value = "") {
  const key = normalizeKey(value);
  if (assetStatusLabels[key]) return key;
  const match = Object.entries(assetStatusLabels).find(
    ([, label]) => label.toLowerCase() === String(value).toLowerCase(),
  );
  return match ? match[0] : key || "operational";
}

export function categoryLabel(value = "") {
  const key = normalizeKey(value);
  if (categoryLabels[key]) return categoryLabels[key];
  const match = Object.entries(categoryLabels).find(
    ([, label]) => label.toLowerCase() === String(value).toLowerCase(),
  );
  if (match) return match[1];
  return value ? humanize(value) : "Other";
}

export function categoryValue(value = "") {
  const key = normalizeKey(value);
  if (categoryLabels[key]) return key;
  const match = Object.entries(categoryLabels).find(
    ([, label]) => label.toLowerCase() === String(value).toLowerCase(),
  );
  if (match) return match[0];
  return key || "other";
}

export function humanize(value = "") {
  return String(value)
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function initials(name = "") {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "FF"
  );
}

export function statusTone(status = "") {
  const key = String(status).toLowerCase();
  if (key.includes("complete") || key === "resolved") return "success";
  if (key.includes("progress") || key.includes("started")) return "info";
  if (
    key.includes("urgent") ||
    key.includes("overdue") ||
    key.includes("reject")
  )
    return "danger";
  if (
    key.includes("hold") ||
    key.includes("await") ||
    key.includes("review") ||
    key.includes("pending")
  )
    return "warning";
  return "neutral";
}

export function priorityTone(priority = "") {
  const key = String(priority).toLowerCase();
  return key === "urgent" || key === "high"
    ? "danger"
    : key === "low"
      ? "low"
      : "normal";
}

export function requestLocation(request = {}) {
  return [
    request.building,
    request.floor ? `Floor ${request.floor}` : "",
    request.room ? `Room ${request.room}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
