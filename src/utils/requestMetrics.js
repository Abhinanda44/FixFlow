export function countsByStatus(requests = []) {
  return requests.reduce((acc, request) => {
    const status = request.status || "Unknown";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});
}
export function isOverdue(item, now = new Date()) {
  return Boolean(
    item.due &&
      new Date(`${item.due}T23:59:59`) < now &&
      !["Completed", "Rejected"].includes(item.status),
  );
}
