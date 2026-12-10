// Route identifiers for requests can be numbers (e.g. a serial request_number)
// while `useParams()` always returns a string. Compare every candidate as a
// trimmed string, and accept the linked work-order id as well so a work-order
// link can still resolve to its parent request.
export function requestMatchesKey(request, key) {
  if (!request) return false;
  const target = String(key ?? "").trim();
  if (!target) return false;
  return [request.id, request.rawId, request.requestNumber, request.workOrderId]
    .filter((value) => value !== null && value !== undefined && value !== "")
    .some((value) => String(value).trim() === target);
}

export function requestRowMatchesKey(row, key) {
  if (!row) return false;
  const target = String(key ?? "").trim();
  if (!target) return false;
  return [row.id, row.request_number]
    .filter((value) => value !== null && value !== undefined && value !== "")
    .some((value) => String(value).trim() === target);
}
