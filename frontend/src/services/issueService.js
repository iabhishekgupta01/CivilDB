import { apiClient } from "./apiClient";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";
const SERVER_BASE = API_BASE.replace(/\/api\/v1\/?$/, "");

const toQuery = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.append(key, String(value));
  });
  return search.toString();
};

export const resolveMediaUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${SERVER_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
};

export const issueService = {
  createCaptureSession: async () => {
    const response = await apiClient.post("/capture/session", {});
    return response.data;
  },

  uploadIssuePhoto: async ({
    file,
    captureSessionId,
    nonce,
    captureMode,
    latitude,
    longitude,
    accuracyM,
    deviceCapturedAt,
    kind = "issue_photo"
  }) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", kind);
    formData.append("captureMode", captureMode);
    formData.append("latitude", String(latitude));
    formData.append("longitude", String(longitude));
    if (accuracyM !== undefined && accuracyM !== null) {
      formData.append("accuracyM", String(accuracyM));
    }
    formData.append("deviceCapturedAt", deviceCapturedAt);
    formData.append("captureSessionId", captureSessionId);
    formData.append("nonce", nonce);

    const response = await apiClient.post("/media/upload", formData);
    return response.data;
  },

  uploadResolutionProof: async ({
    file,
    captureSessionId,
    nonce,
    latitude,
    longitude,
    accuracyM,
    deviceCapturedAt
  }) => {
    return issueService.uploadIssuePhoto({
      file,
      captureSessionId,
      nonce,
      captureMode: "file_upload",
      latitude,
      longitude,
      accuracyM,
      deviceCapturedAt,
      kind: "resolution_proof"
    });
  },

  findDuplicates: async ({ lat, lon, category, radiusM = 100 }) => {
    const params = new URLSearchParams({
      lat: String(lat),
      lon: String(lon),
      radiusM: String(radiusM)
    });
    if (category) params.append("category", category);

    const response = await apiClient.get(`/issues/duplicates?${params.toString()}`);
    return response.data;
  },

  createIssue: async (payload) => {
    const response = await apiClient.post("/issues", payload);
    return response.data;
  },

  upvoteIssue: async (issueId) => {
    const response = await apiClient.post(`/issues/${issueId}/upvote`, {});
    return response.data;
  },

  verifyIssue: async (issueId) => {
    const response = await apiClient.post(`/issues/${issueId}/verify`, {});
    return response.data;
  },

  listIssues: async (params = {}) => {
    const query = toQuery(params);
    const response = await apiClient.get(`/issues${query ? `?${query}` : ""}`);
    return response.data;
  },

  getIssueById: async (issueId) => {
    const response = await apiClient.get(`/issues/${issueId}`);
    return response.data;
  },

  createDispute: async (issueId, payload) => {
    const response = await apiClient.post(`/issues/${issueId}/disputes`, payload);
    return response.data;
  },

  updateIssueStatus: async (issueId, payload) => {
    const response = await apiClient.post(`/issues/${issueId}/status`, payload);
    return response.data;
  },

  getStaffQueue: async () => {
    const response = await apiClient.get("/issues/staff/queue");
    return response.data;
  },

  getAdminDisputes: async () => {
    const response = await apiClient.get("/issues/admin/disputes");
    return response.data;
  },

  reviewDispute: async (disputeId, payload) => {
    const response = await apiClient.post(`/issues/disputes/${disputeId}/review`, payload);
    return response.data;
  }
};
