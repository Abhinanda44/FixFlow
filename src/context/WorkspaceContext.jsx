import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { supabase } from "../lib/supabase.js";
import {
  acceptWorkOrder,
  assignTechnician,
  completeWorkOrder,
  createMaintenanceRequest,
  displayName,
  fetchPlaces,
  fetchProfile,
  loadAllProfiles,
  loadNotifications,
  loadRecentActivity,
  loadRequests,
  loadTechnicianWorkspace,
  loadTechnicians,
  markNotificationsRead,
  reviewMaintenanceRequest,
  saveAsset,
  saveBuilding,
  saveRoom,
  saveTechnician,
  updateWorkOrderProgress,
  workOrderFromRequest,
} from "../lib/data.js";
import { initials, roles } from "../utils/statusHelpers.js";

const WorkspaceContext = createContext(null);

const emptyData = {
  requests: [],
  workOrders: [],
  technicians: [],
  buildings: [],
  rooms: [],
  assets: [],
  notifications: [],
  activity: [],
  profiles: [],
  technician: null,
};

const analysisRules = [
  {
    words: ["leak", "water", "pipe", "sink", "drip"],
    category: "Plumbing",
    urgency: "Normal",
    detail: "Possible water leak — check whether water is actively pooling.",
  },
  {
    words: ["fan", "light", "flicker", "power", "switch", "outlet"],
    category: "Electrical",
    urgency: "Normal",
    detail:
      "Electrical issue detected — note whether the circuit is still operating.",
  },
  {
    words: ["ac", "air conditioning", "cool", "heat", "filter"],
    category: "HVAC / Air Conditioning",
    urgency: "Normal",
    detail:
      "Climate-control issue detected — include the thermostat or unit display state.",
  },
  {
    words: ["wifi", "wi-fi", "network", "projector", "screen", "laptop"],
    category: "IT / Network",
    urgency: "Normal",
    detail:
      "Technology issue detected — include equipment ID and troubleshooting already tried.",
  },
  {
    words: ["chair", "desk", "table", "furniture", "door"],
    category: "Furniture",
    urgency: "Low",
    detail:
      "Furniture or fixture repair — mention any instability or immediate safety concern.",
  },
];

function analyzeLocally(form = {}) {
  const text = `${form.title || ""} ${form.description || ""}`.toLowerCase();
  const matched = analysisRules.find((rule) =>
    rule.words.some((word) => text.includes(word)),
  );
  const urgency =
    matched?.category === "Plumbing" && /flood|steady|pool|burst/.test(text)
      ? "High"
      : matched?.category === "Electrical" &&
          /spark|smoke|burn|exposed|dark/.test(text)
        ? "Urgent"
        : matched?.category === "HVAC / Air Conditioning" &&
            /lab|server|extreme|heat/.test(text)
          ? "High"
          : matched?.urgency || "Normal";
  const missing = [];
  if (!form.building) missing.push("Building");
  if (!form.room) missing.push("Room or area");
  if ((form.description || "").trim().length < 28)
    missing.push("A little more detail about what you observed");

  return {
    category: matched?.category || form.category || "Other",
    urgency,
    detail:
      matched?.detail ||
      "Add what changed, where it happened, and whether it is getting worse.",
    extractedLocation:
      [form.building, form.room].filter(Boolean).join(" · ") ||
      "No location detected yet",
    missing,
    questions:
      matched?.category === "Plumbing"
        ? ["Is water still flowing?", "Has the supply valve been checked?"]
        : matched?.category === "Electrical"
          ? [
              "Does the issue affect nearby fixtures?",
              "Is there any heat or burning smell?",
            ]
          : [
              "When did the issue begin?",
              "Is the equipment still safe to use?",
            ],
    confidence: matched ? "Suggested from the wording" : "Needs your review",
  };
}

export function WorkspaceProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState("loading");
  const [authError, setAuthError] = useState("");
  const [data, setData] = useState(emptyData);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");
  const [toast, setToast] = useState(null);
  const [refreshToken, setRefreshToken] = useState(0);

  const profileRef = useRef(null);
  const statusRef = useRef(status);
  const activeRef = useRef(true);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const notify = useCallback((message, tone = "info") => {
    if (!message) return;
    setToast({ message, tone });
    window.clearTimeout(window.__fixflowToast);
    window.__fixflowToast = window.setTimeout(() => setToast(null), 4200);
  }, []);

  const clearAuth = useCallback(() => {
    profileRef.current = null;
    setProfile(null);
    setSession(null);
    setData(emptyData);
    setStatus("signedOut");
  }, []);

  const syncSession = useCallback(
    async (nextSession) => {
      if (!activeRef.current) return;
      if (!nextSession?.user) {
        clearAuth();
        return;
      }

      if (
        profileRef.current?.id === nextSession.user.id &&
        statusRef.current === "signedIn"
      ) {
        setSession(nextSession);
        return;
      }

      setSession(nextSession);
      setStatus("loading");
      try {
        const nextProfile = await fetchProfile(nextSession.user.id);
        if (!activeRef.current) return;
        if (!nextProfile) {
          setAuthError(
            "Your account is authenticated but has no FixFlow profile. Ask an administrator to create your profile, then sign in again.",
          );
          await supabase.auth.signOut();
          clearAuth();
          return;
        }
        if (!roles.includes(String(nextProfile.role || "").toLowerCase())) {
          setAuthError(
            `Your profile has an invalid role (${nextProfile.role || "missing"}). Dashboard access is blocked until an administrator fixes it.`,
          );
          await supabase.auth.signOut();
          clearAuth();
          return;
        }
        const normalized = {
          ...nextProfile,
          role: String(nextProfile.role).toLowerCase(),
        };
        profileRef.current = normalized;
        setProfile(normalized);
        setAuthError("");
        setStatus("signedIn");
      } catch (error) {
        if (!activeRef.current) return;
        setAuthError(
          error.message ||
            "Your profile could not be loaded. Please try signing in again.",
        );
        clearAuth();
      }
    },
    [clearAuth],
  );

  useEffect(() => {
    activeRef.current = true;
    let disposed = false;

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        if (disposed) return;
        if (event === "SIGNED_OUT") {
          clearAuth();
          return;
        }
        // Defer Supabase queries so the auth callback lock is released first.
        window.setTimeout(() => {
          if (!disposed) syncSession(nextSession);
        }, 0);
      },
    );

    supabase.auth
      .getSession()
      .then(({ data: sessionData, error }) => {
        if (disposed) return;
        if (error) {
          setAuthError(error.message);
          setStatus("signedOut");
          return;
        }
        syncSession(sessionData.session);
      })
      .catch((error) => {
        if (disposed) return;
        setAuthError(error.message);
        setStatus("signedOut");
      });

    return () => {
      disposed = true;
      activeRef.current = false;
      subscription?.subscription?.unsubscribe();
    };
  }, [clearAuth, syncSession]);

  useEffect(() => {
    if (!profile) {
      setData(emptyData);
      setDataLoading(false);
      return undefined;
    }

    let cancelled = false;
    setDataLoading(true);
    setDataError("");

    const load = async () => {
      try {
        if (profile.role === "requester") {
          const requests = await loadRequests({ requesterId: profile.id });
          const [notifications, places] = await Promise.all([
            loadNotifications(profile.id).catch(() => []),
            fetchPlaces().catch(() => null),
          ]);
          if (cancelled) return;
          setData({
            ...emptyData,
            requests,
            notifications,
            buildings: places?.buildings || [],
            rooms: places?.rooms || [],
            assets: places?.assets || [],
          });
          if (!places) {
            setDataError(
              "Location data could not be loaded, so new requests may not be available until it is fixed.",
            );
          }
          return;
        }

        if (profile.role === "technician") {
          const [workspace, notifications] = await Promise.all([
            loadTechnicianWorkspace(profile.id),
            loadNotifications(profile.id),
          ]);
          if (cancelled) return;
          setData({
            ...emptyData,
            requests: workspace.requests,
            workOrders: workspace.workOrders,
            technician: workspace.technician,
            notifications,
          });
          return;
        }

        const [requests, technicians, notifications, activity, places] =
          await Promise.all([
            loadRequests(),
            loadTechnicians(),
            loadNotifications(profile.id),
            loadRecentActivity(12),
            fetchPlaces(),
          ]);
        const profiles =
          profile.role === "admin" ? await loadAllProfiles() : [];
        if (cancelled) return;
        setData({
          ...emptyData,
          requests,
          workOrders: requests
            .map((request) => workOrderFromRequest(request))
            .filter(Boolean),
          technicians,
          buildings: places.buildings,
          rooms: places.rooms,
          assets: places.assets,
          notifications,
          activity,
          profiles,
        });
      } catch (error) {
        if (!cancelled)
          setDataError(
            error.message || "Workspace data could not be loaded right now.",
          );
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [profile, refreshToken]);

  const refresh = useCallback(() => {
    setRefreshToken((value) => value + 1);
  }, []);

  const signIn = useCallback(
    async (email, password) => {
      setAuthError("");
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw new Error(error.message);
      const nextProfile = await fetchProfile(authData.user.id);
      if (!nextProfile) {
        await supabase.auth.signOut();
        throw new Error(
          "Your account has no FixFlow profile. Ask an administrator to create your profile before signing in.",
        );
      }
      if (!roles.includes(String(nextProfile.role || "").toLowerCase())) {
        await supabase.auth.signOut();
        throw new Error(
          "Your profile has an invalid role. Dashboard access is blocked until an administrator fixes it.",
        );
      }
      const normalized = {
        ...nextProfile,
        role: String(nextProfile.role).toLowerCase(),
      };
      profileRef.current = normalized;
      setProfile(normalized);
      setSession(authData.session);
      setStatus("signedIn");
      return normalized;
    },
    [],
  );

  const signUp = useCallback(async ({ fullName, email, password }) => {
    const { data: authData, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });
    if (error) throw new Error(error.message);
    if (authData.session) {
      await syncSession(authData.session);
      if (!profileRef.current) {
        throw new Error(
          "Your account was created, but your FixFlow profile could not be loaded. Confirm your email and sign in, or ask an administrator to check the signup trigger.",
        );
      }
    }
    return {
      needsConfirmation: !authData.session,
      user: authData.user,
    };
  }, [syncSession]);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
    setAuthError("");
    clearAuth();
  }, [clearAuth]);

  const resetPassword = useCallback(async (email) => {
    const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin;
    const redirectTo = `${siteUrl.replace(/\/$/, "")}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo },
    );
    if (error) throw new Error(error.message);
  }, []);

  const updatePassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(error.message);
  }, []);

  const runAction = useCallback(
    async (action, successMessage) => {
      try {
        await action();
        notify(successMessage);
        refresh();
        return true;
      } catch (error) {
        notify(error.message || "The action could not be completed.", "error");
        return false;
      }
    },
    [notify, refresh],
  );

  const createRequest = useCallback(
    (payload) =>
      runAction(
        () => createMaintenanceRequest(payload),
        "Your maintenance request was submitted.",
      ),
    [runAction],
  );

  const reviewRequest = useCallback(
    ({ requestId, approved, message }) =>
      runAction(
        () =>
          reviewMaintenanceRequest({
            requestId,
            approved,
            message,
          }),
        approved ? "Request approved." : "Request rejected.",
      ),
    [runAction],
  );

  const assignRequest = useCallback(
    ({ requestId, technicianId, instructions, dueDate }) =>
      runAction(
        () =>
          assignTechnician({
            requestId,
            technicianId,
            instructions,
            dueDate,
          }),
        "Technician assigned and work order created.",
      ),
    [runAction],
  );

  const acceptOrder = useCallback(
    (workOrderId) =>
      runAction(
        () => acceptWorkOrder(workOrderId),
        "Work order accepted.",
      ),
    [runAction],
  );

  const progressOrder = useCallback(
    ({ workOrderId, status, message }) =>
      runAction(
        () => updateWorkOrderProgress({ workOrderId, status, message }),
        "Work order progress updated.",
      ),
    [runAction],
  );

  const finishOrder = useCallback(
    ({ workOrderId, completionNotes }) =>
      runAction(
        () => completeWorkOrder({ workOrderId, completionNotes }),
        "Work order completed.",
      ),
    [runAction],
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (!profile?.id) return;
    try {
      await markNotificationsRead(profile.id);
      refresh();
    } catch (error) {
      notify(error.message, "error");
    }
  }, [notify, profile?.id, refresh]);

  const createBuilding = useCallback(
    (payload) =>
      runAction(() => saveBuilding(payload), "Building saved."),
    [runAction],
  );
  const updateBuilding = useCallback(
    (payload) =>
      runAction(() => saveBuilding(payload), "Building updated."),
    [runAction],
  );
  const createRoom = useCallback(
    (payload) => runAction(() => saveRoom(payload), "Room saved."),
    [runAction],
  );
  const updateRoom = useCallback(
    (payload) => runAction(() => saveRoom(payload), "Room updated."),
    [runAction],
  );
  const createAsset = useCallback(
    (payload) => runAction(() => saveAsset(payload), "Asset saved."),
    [runAction],
  );
  const updateAsset = useCallback(
    (payload) => runAction(() => saveAsset(payload), "Asset updated."),
    [runAction],
  );
  const updateTechnician = useCallback(
    (payload) =>
      runAction(() => saveTechnician(payload), "Technician profile updated."),
    [runAction],
  );

  const analyzeComplaint = useCallback((form) => analyzeLocally(form), []);

  const profileName = useMemo(
    () =>
      profile?.full_name?.trim() ||
      profile?.email ||
      (profile ? "Profile name not set" : ""),
    [profile],
  );

  const unreadCount = useMemo(
    () => data.notifications.filter((item) => !item.isRead).length,
    [data.notifications],
  );

  const value = {
    status,
    session,
    user: session?.user || null,
    profile,
    role: profile?.role || null,
    profileName,
    profileInitials: profile ? initials(profileName) : "FF",
    authError,
    dataError,
    dataLoading,
    unreadCount,
    ...data,
    toast,
    notify,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    refresh,
    createRequest,
    reviewRequest,
    assignRequest,
    acceptOrder,
    progressOrder,
    finishOrder,
    markAllNotificationsRead,
    createBuilding,
    updateBuilding,
    createRoom,
    updateRoom,
    createAsset,
    updateAsset,
    updateTechnician,
    analyzeComplaint,
    displayName,
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
      {toast && (
        <div
          className={`toast ${toast.tone === "error" ? "toast-error" : ""}`}
          role="status"
        >
          {toast.message}
        </div>
      )}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return context;
}
