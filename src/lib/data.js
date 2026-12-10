import { supabase } from "./supabase.js";
import {
  assetStatusLabel,
  availabilityLabel,
  availabilityValue,
  categoryLabel,
  categoryValue,
  humanize,
  initials,
  normalizeKey,
  priorityLabel,
  priorityValue,
  statusLabel,
  statusValue,
} from "../utils/statusHelpers.js";
import { relativeDate } from "../utils/formatDate.js";
import { requestRowMatchesKey } from "../utils/requestKeys.js";

const ACTIVE_WORK_STATUSES = ["assigned", "accepted", "in_progress", "on_hold"];

function unique(values = []) {
  return [...new Set(values.filter(Boolean))];
}

function dateOnly(value) {
  return value ? String(value).slice(0, 10) : "";
}

function errorMessage(error) {
  return error?.message || "The database request could not be completed.";
}

function unwrap({ data, error }) {
  if (error) throw new Error(errorMessage(error));
  return data || [];
}

async function selectIn(table, column, ids, select = "*") {
  const list = unique(ids);
  if (!list.length) return [];
  const { data, error } = await supabase
    .from(table)
    .select(select)
    .in(column, list);
  if (error) throw new Error(errorMessage(error));
  return data || [];
}

async function selectAll(table, select = "*", order = "created_at") {
  let query = supabase.from(table).select(select);
  if (order) query = query.order(order, { ascending: true });
  return unwrap(await query);
}

export function displayName(profile, fallback = "Profile name not set") {
  if (!profile) return fallback;
  return profile.full_name?.trim() || profile.email || fallback;
}

export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, phone, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(errorMessage(error));
  return data;
}

export async function fetchPlaces() {
  const [buildings, rooms, assets] = await Promise.all([
    selectAll("buildings"),
    selectAll("rooms"),
    selectAll("assets"),
  ]);
  return { buildings, rooms, assets };
}

function mapActivity(activity, profilesById, requestsById) {
  return activity
    .slice()
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .map((item) => {
      const actor = profilesById.get(item.actor_id);
      const request = requestsById.get(item.request_id);
      return {
        id: item.id,
        label: humanize(item.activity_type || "activity"),
        date: relativeDate(item.created_at),
        note:
          item.message ||
          `${humanize(item.activity_type || "activity")}${
            request ? ` on ${request.request_number || request.title}` : ""
          }`,
        type: item.activity_type,
        actor: displayName(actor, "System"),
        createdAt: item.created_at,
      };
    });
}

function mapRequest(row, context) {
  const {
    buildingsById,
    roomsById,
    assetsById,
    profilesById,
    workOrdersByRequest,
    activityByRequest,
    requestsById,
  } = context;
  const building = buildingsById.get(row.building_id);
  const room = roomsById.get(row.room_id);
  const asset = assetsById.get(row.asset_id);
  const requesterProfile = profilesById.get(row.requester_id);
  const workOrder = workOrdersByRequest.get(row.id);
  const technician = workOrder
    ? profilesById.get(workOrder.assigned_technician_id)
    : null;
  const activity = activityByRequest.get(row.id) || [];
  const requestKey = row.request_number || row.id;
  const selfRef = {
    id: requestKey,
    request_number: row.request_number,
    title: row.title,
  };

  return {
    id: requestKey,
    rawId: row.id,
    requestNumber: row.request_number,
    title: row.title || "Untitled maintenance request",
    description: row.description || "",
    category: categoryLabel(row.category),
    categoryValue: categoryValue(row.category),
    rawCategory: row.category,
    priority: priorityLabel(row.priority),
    priorityValue: priorityValue(row.priority),
    rawPriority: row.priority,
    status: statusLabel(row.status),
    statusValue: statusValue(row.status),
    rawStatus: row.status,
    aiSuggestedCategory: row.ai_suggested_category
      ? categoryLabel(row.ai_suggested_category)
      : "",
    aiSuggestedPriority: row.ai_suggested_priority
      ? priorityLabel(row.ai_suggested_priority)
      : "",
    aiAnalysis: row.ai_analysis || null,
    building: building?.name || "",
    buildingCode: building?.code || "",
    buildingAddress: building?.address || "",
    buildingId: row.building_id || "",
    room: room?.name || "",
    roomId: row.room_id || "",
    floor: room?.floor || "",
    asset: asset?.name || "",
    assetCode: asset?.asset_code || "",
    assetId: row.asset_id || "",
    assetStatus: asset?.status ? assetStatusLabel(asset.status) : "",
    requester: displayName(requesterProfile, "Requester profile name not set"),
    requesterEmail: requesterProfile?.email || "",
    requesterId: row.requester_id,
    submitted: row.created_at,
    updated: row.updated_at,
    createdAt: row.created_at,
    due: dateOnly(workOrder?.due_date),
    assignedTo: workOrder
      ? displayName(technician, "Technician profile name not set")
      : "",
    assignedTechnicianId: workOrder?.assigned_technician_id || "",
    workOrderId: workOrder?.id || "",
    workOrderStatus: workOrder ? statusLabel(workOrder.status) : "",
    workOrderStatusValue: workOrder ? statusValue(workOrder.status) : "",
    workOrderRawStatus: workOrder?.status || "",
    workOrderDue: dateOnly(workOrder?.due_date),
    workOrderInstructions: workOrder?.instructions || "",
    workOrderCompletionNotes: workOrder?.completion_notes || "",
    workOrderCompletedAt: workOrder?.completed_at || "",
    workOrderCreatedAt: workOrder?.created_at || "",
    completionNotes: workOrder?.completion_notes || "",
    instructions: workOrder?.instructions || "",
    photo: null,
    updates: mapActivity(activity, profilesById, {
      ...requestsById,
      get: (id) => (id === row.id ? selfRef : requestsById.get(id)),
    }),
    activity,
  };
}

async function hydrateRequests(rows) {
  if (!rows.length) return [];
  const requestIds = rows.map((row) => row.id);
  const buildingIds = rows.map((row) => row.building_id);
  const roomIds = rows.map((row) => row.room_id);
  const assetIds = rows.map((row) => row.asset_id);
  const requesterIds = rows.map((row) => row.requester_id);

  const [buildings, rooms, assets, workOrders, activity] = await Promise.all([
    selectIn("buildings", "id", buildingIds),
    selectIn("rooms", "id", roomIds),
    selectIn("assets", "id", assetIds),
    // Work orders and activity can be more tightly restricted than the parent
    // request. A denied read there must not hide the request itself (which was
    // the cause of "Request not found" for some requesters).
    selectIn("work_orders", "request_id", requestIds).catch(() => []),
    selectIn("request_activity", "request_id", requestIds).catch(() => []),
  ]);

  const technicianIds = workOrders.map((item) => item.assigned_technician_id);
  const actorIds = activity.map((item) => item.actor_id);
  let profiles = [];
  try {
    profiles = await selectIn(
      "profiles",
      "id",
      unique([...requesterIds, ...technicianIds, ...actorIds]),
    );
  } catch {
    // Profile rows may be restricted by RLS; fall back to safe display labels.
    profiles = [];
  }

  const buildingsById = new Map(buildings.map((item) => [item.id, item]));
  const roomsById = new Map(rooms.map((item) => [item.id, item]));
  const assetsById = new Map(assets.map((item) => [item.id, item]));
  const profilesById = new Map(profiles.map((item) => [item.id, item]));
  const requestsById = new Map(rows.map((item) => [item.id, item]));

  const workOrdersByRequest = new Map();
  workOrders
    .slice()
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .forEach((item) => {
      if (!workOrdersByRequest.has(item.request_id))
        workOrdersByRequest.set(item.request_id, item);
    });

  const activityByRequest = new Map();
  activity.forEach((item) => {
    const list = activityByRequest.get(item.request_id) || [];
    list.push(item);
    activityByRequest.set(item.request_id, list);
  });

  const context = {
    buildingsById,
    roomsById,
    assetsById,
    profilesById,
    workOrdersByRequest,
    activityByRequest,
    requestsById,
  };

  return rows.map((row) => mapRequest(row, context));
}

export async function loadRequests({ requesterId, requestIds } = {}) {
  let query = supabase
    .from("maintenance_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (requesterId) query = query.eq("requester_id", requesterId);
  if (requestIds) {
    const ids = unique(requestIds);
    if (!ids.length) return [];
    query = query.in("id", ids);
  }

  const { data, error } = await query;
  if (error) throw new Error(errorMessage(error));
  return hydrateRequests(data || []);
}

// Fetch a single request (and its work order) directly from Supabase instead
// of relying only on the in-memory workspace list. RLS still scopes the rows,
// so a requester only ever receives their own requests.
export async function loadRequestDetails(requestId) {
  const key = String(requestId ?? "").trim();
  if (!key) return null;

  const { data, error } = await supabase
    .from("maintenance_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(errorMessage(error));

  const rows = data || [];
  let row = rows.find((item) => requestRowMatchesKey(item, key));

  if (!row) {
    // The route may carry a work order id. Resolve it to the parent request;
    // this is RLS-scoped and silently falls back to "not found" if blocked.
    const looksLikeId =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        key,
      );
    if (looksLikeId) {
      try {
        const { data: workOrders } = await supabase
          .from("work_orders")
          .select("request_id")
          .eq("id", key)
          .limit(1);
        const parentId = workOrders?.[0]?.request_id;
        if (parentId) {
          row = rows.find((item) => String(item.id) === String(parentId));
        }
      } catch {
        // Work-order access may be restricted; treat as not found.
      }
    }
  }

  if (!row) return null;
  const [hydrated] = await hydrateRequests([row]);
  return hydrated || null;
}

function buildWorkOrder(row, request) {
  return {
    id: row.id,
    label: `WO-${String(row.id).slice(0, 8).toUpperCase()}`,
    requestId: request?.id || row.request_id,
    rawRequestId: row.request_id,
    title: request?.title || "Maintenance work order",
    description: request?.description || "",
    location: request
      ? [
          request.building,
          request.floor ? `Floor ${request.floor}` : "",
          request.room
            ? /^room\b/i.test(request.room)
              ? request.room
              : `Room ${request.room}`
            : "",
        ]
          .filter(Boolean)
          .join(" · ")
      : "",
    building: request?.building || "",
    room: request?.room || "",
    floor: request?.floor || "",
    asset: request?.asset || "",
    assetCode: request?.assetCode || "",
    priority: request?.priority || "Normal",
    priorityValue: request?.priorityValue || "medium",
    requester: request?.requester || "",
    status: statusLabel(row.status),
    statusValue: statusValue(row.status),
    rawStatus: row.status,
    assignedTo: request?.assignedTo || "",
    assignedTechnicianId: row.assigned_technician_id || "",
    due: dateOnly(row.due_date),
    instructions: row.instructions || "",
    notes: row.completion_notes || "",
    completionNotes: row.completion_notes || "",
    completedAt: row.completed_at || "",
    createdAt: row.created_at,
    updates: request?.updates || [],
  };
}

export function workOrderFromRequest(request) {
  if (!request?.workOrderId) return null;
  return {
    id: request.workOrderId,
    label: `WO-${String(request.workOrderId).slice(0, 8).toUpperCase()}`,
    requestId: request.id,
    rawRequestId: request.rawId,
    title: request.title,
    description: request.description,
    location: [
      request.building,
      request.floor ? `Floor ${request.floor}` : "",
      request.room
        ? /^room\b/i.test(request.room)
          ? request.room
          : `Room ${request.room}`
        : "",
    ]
      .filter(Boolean)
      .join(" · "),
    building: request.building,
    room: request.room,
    floor: request.floor,
    asset: request.asset,
    assetCode: request.assetCode,
    priority: request.priority,
    priorityValue: request.priorityValue,
    requester: request.requester,
    status: request.workOrderStatus,
    statusValue: request.workOrderStatusValue,
    rawStatus: request.workOrderRawStatus,
    assignedTo: request.assignedTo,
    assignedTechnicianId: request.assignedTechnicianId,
    due: request.workOrderDue,
    instructions: request.workOrderInstructions,
    notes: request.workOrderCompletionNotes,
    completionNotes: request.workOrderCompletionNotes,
    completedAt: request.workOrderCompletedAt,
    createdAt: request.workOrderCreatedAt,
    updates: request.updates || [],
  };
}

export async function loadTechnicianWorkspace(technicianId) {
  const { data: rows, error } = await supabase
    .from("work_orders")
    .select("*")
    .eq("assigned_technician_id", technicianId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(errorMessage(error));

  const requests = await loadRequests({
    requestIds: (rows || []).map((item) => item.request_id),
  });
  const requestsById = new Map(requests.map((item) => [item.rawId, item]));
  const workOrders = (rows || []).map((row) =>
    buildWorkOrder(row, requestsById.get(row.request_id)),
  );

  const profile = await fetchProfile(technicianId);
  const { data: techProfile } = await supabase
    .from("technician_profiles")
    .select("*")
    .eq("id", technicianId)
    .maybeSingle();
  const { data: skillRows } = await supabase
    .from("technician_skills")
    .select("*")
    .eq("technician_id", technicianId);

  return {
    requests,
    workOrders,
    technician: {
      id: technicianId,
      name: displayName(profile, "Technician profile name not set"),
      email: profile?.email || "",
      phone: profile?.phone || "",
      initials: initials(displayName(profile, "Technician")),
      availability: availabilityLabel(techProfile?.availability || "available"),
      availabilityValue: availabilityValue(
        techProfile?.availability || "available",
      ),
      capacity: techProfile?.capacity ?? 0,
      active: workOrders.filter((item) =>
        ACTIVE_WORK_STATUSES.includes(
          normalizeKey(item.rawStatus || item.status),
        ),
      ).length,
      skills: (skillRows || []).map((item) => item.skill),
    },
  };
}

export async function loadTechnicians() {
  const [profiles, techProfiles, skillRows, workOrders] = await Promise.all([
    selectAll("profiles"),
    selectAll("technician_profiles"),
    selectAll("technician_skills", "*", null),
    selectAll("work_orders", "id, assigned_technician_id, status, created_at"),
  ]);
  const technicianProfiles = profiles.filter(
    (profile) => normalizeKey(profile.role) === "technician",
  );
  const techProfilesById = new Map(techProfiles.map((item) => [item.id, item]));
  const skillsById = new Map();
  skillRows.forEach((item) => {
    const list = skillsById.get(item.technician_id) || [];
    list.push(item.skill);
    skillsById.set(item.technician_id, list);
  });
  const activeById = new Map();
  workOrders.forEach((item) => {
    if (
      ACTIVE_WORK_STATUSES.includes(normalizeKey(item.status)) &&
      item.assigned_technician_id
    ) {
      activeById.set(
        item.assigned_technician_id,
        (activeById.get(item.assigned_technician_id) || 0) + 1,
      );
    }
  });

  return technicianProfiles.map((profile) => {
    const record = techProfilesById.get(profile.id);
    const name = displayName(profile, "Technician profile name not set");
    return {
      id: profile.id,
      name,
      email: profile.email || "",
      phone: profile.phone || "",
      initials: initials(name),
      availability: availabilityLabel(record?.availability || "available"),
      availabilityValue: availabilityValue(record?.availability || "available"),
      capacity: record?.capacity ?? 0,
      active: activeById.get(profile.id) || 0,
      skills: skillsById.get(profile.id) || [],
      createdAt: profile.created_at,
    };
  });
}

export async function loadAllProfiles() {
  return selectAll("profiles");
}

export async function loadNotifications(userId) {
  if (!userId) return [];
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(errorMessage(error));
  return (data || []).map((item) => ({
    id: item.id,
    title: item.title || "Notification",
    detail: item.message || "",
    time: relativeDate(item.created_at),
    isRead: Boolean(item.is_read),
    relatedRequestId: item.related_request_id,
    createdAt: item.created_at,
    type: item.notification_type,
  }));
}

export async function loadRecentActivity(limit = 10) {
  const { data, error } = await supabase
    .from("request_activity")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(errorMessage(error));

  const rows = data || [];
  const [profiles, requests] = await Promise.all([
    selectIn(
      "profiles",
      "id",
      rows.map((item) => item.actor_id),
    ).catch(() => []),
    selectIn(
      "maintenance_requests",
      "id",
      rows.map((item) => item.request_id),
    ).catch(() => []),
  ]);
  const profilesById = new Map(profiles.map((item) => [item.id, item]));
  const requestsById = new Map(requests.map((item) => [item.id, item]));

  return rows.map((item) => {
    const actor = profilesById.get(item.actor_id);
    const request = requestsById.get(item.request_id);
    const type = normalizeKey(item.activity_type || "");
    const kind = type.includes("complete")
      ? "complete"
      : type.includes("assign") || type.includes("approv")
        ? "approval"
        : type.includes("work") || type.includes("progress")
          ? "work"
          : "update";
    return {
      id: item.id,
      initials: initials(displayName(actor, "System")),
      name: displayName(actor, "System"),
      action: humanize(item.activity_type || "activity"),
      target:
        request?.request_number || request?.title || "maintenance request",
      message: item.message || "",
      time: relativeDate(item.created_at),
      kind,
    };
  });
}

export async function markNotificationsRead(userId) {
  if (!userId) return;
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", userId)
    .eq("is_read", false);
  if (error) throw new Error(errorMessage(error));
}

// The requester role only has column-level INSERT privileges on these fields.
// Status, request_number, id, timestamps, and AI suggestion columns are
// generated by the database, so they must never be sent from the client.
const REQUEST_INSERT_FIELDS = [
  "building_id",
  "room_id",
  "asset_id",
  "title",
  "description",
  "category",
  "priority",
];

// The database check constraint only accepts these exact priority values.
const REQUEST_PRIORITIES = ["low", "medium", "high", "urgent"];

export async function createMaintenanceRequest(input = {}) {
  const requesterId = input.requester_id;
  if (!requesterId) {
    throw new Error(
      "Your session has expired. Please sign in again before submitting a request.",
    );
  }

  const payload = { requester_id: requesterId };
  for (const field of REQUEST_INSERT_FIELDS) {
    const value = input[field];
    payload[field] = value === "" || value === undefined ? null : value;
  }

  // Normalize the UI label ("Normal") to the database value ("medium") and
  // guarantee the insert only uses a value allowed by the check constraint.
  const priority = priorityValue(input.priority || "Normal");
  payload.priority = REQUEST_PRIORITIES.includes(priority) ? priority : "medium";

  const { error } = await supabase.from("maintenance_requests").insert(payload);
  if (error) {
    if (/permission denied/i.test(error.message || "")) {
      throw new Error(
        "Your account is not permitted to submit this request with the current database permissions. Please contact an administrator.",
      );
    }
    throw new Error(errorMessage(error));
  }
}

export async function reviewMaintenanceRequest({
  requestId,
  approved,
  message,
}) {
  const { error } = await supabase.rpc("review_maintenance_request", {
    p_request_id: requestId,
    p_approved: approved,
    p_message: message || "",
  });
  if (error) throw new Error(errorMessage(error));
}

export async function assignTechnician({
  requestId,
  technicianId,
  instructions,
  dueDate,
}) {
  const { error } = await supabase.rpc("assign_technician", {
    p_request_id: requestId,
    p_technician_id: technicianId,
    p_instructions: instructions || "",
    p_due_date: dueDate || null,
  });
  if (error) throw new Error(errorMessage(error));
}

export async function acceptWorkOrder(workOrderId) {
  const { error } = await supabase.rpc("accept_work_order", {
    p_work_order_id: workOrderId,
  });
  if (error) throw new Error(errorMessage(error));
}

export async function updateWorkOrderProgress({
  workOrderId,
  status,
  message,
}) {
  const { error } = await supabase.rpc("update_work_order_progress", {
    p_work_order_id: workOrderId,
    p_new_status: status,
    p_message: message || "",
  });
  if (error) throw new Error(errorMessage(error));
}

export async function completeWorkOrder({ workOrderId, completionNotes }) {
  const { error } = await supabase.rpc("complete_work_order", {
    p_work_order_id: workOrderId,
    p_completion_notes: completionNotes || "",
  });
  if (error) throw new Error(errorMessage(error));
}

export async function saveBuilding({ id, name, code, address }) {
  const payload = { name, code: code || null, address: address || null };
  const { error } = id
    ? await supabase.from("buildings").update(payload).eq("id", id)
    : await supabase.from("buildings").insert(payload);
  if (error) throw new Error(errorMessage(error));
}

export async function saveRoom({ id, buildingId, name, floor }) {
  const payload = {
    building_id: buildingId,
    name,
    floor: floor || null,
  };
  const { error } = id
    ? await supabase.from("rooms").update(payload).eq("id", id)
    : await supabase.from("rooms").insert(payload);
  if (error) throw new Error(errorMessage(error));
}

export async function saveAsset({
  id,
  buildingId,
  roomId,
  name,
  assetCode,
  category,
  status,
}) {
  const payload = {
    building_id: buildingId || null,
    room_id: roomId || null,
    name,
    asset_code: assetCode || null,
    category: category || null,
    status: status || null,
  };
  const { error } = id
    ? await supabase.from("assets").update(payload).eq("id", id)
    : await supabase.from("assets").insert(payload);
  if (error) throw new Error(errorMessage(error));
}

export async function saveTechnician({
  id,
  name,
  phone,
  availability,
  capacity,
  skills,
}) {
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name: name, phone: phone || null })
    .eq("id", id);
  if (profileError) throw new Error(errorMessage(profileError));

  const { error: techError } = await supabase
    .from("technician_profiles")
    .upsert(
      {
        id,
        availability: availabilityValue(availability),
        capacity: Number(capacity) || 0,
      },
      { onConflict: "id" },
    );
  if (techError) throw new Error(errorMessage(techError));

  const { error: deleteError } = await supabase
    .from("technician_skills")
    .delete()
    .eq("technician_id", id);
  if (deleteError) throw new Error(errorMessage(deleteError));

  const skillRows = (skills || [])
    .map((skill) => String(skill).trim())
    .filter(Boolean)
    .map((skill) => ({ technician_id: id, skill }));
  if (skillRows.length) {
    const { error: skillError } = await supabase
      .from("technician_skills")
      .insert(skillRows);
    if (skillError) throw new Error(errorMessage(skillError));
  }
}
