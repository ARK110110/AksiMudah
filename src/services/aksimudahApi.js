import { apiRequest } from "./apiClient";

export const authApi = {
  register: (payload) =>
    apiRequest("/api/auth/register", { method: "POST", body: payload }),
  login: (payload) =>
    apiRequest("/api/auth/login", { method: "POST", body: payload }),
  me: (token) => apiRequest("/api/auth/me", { token }),
  updateMe: (payload, token) =>
    apiRequest("/api/users/me", { method: "PATCH", body: payload, token }),
  changePassword: (payload, token) =>
    apiRequest("/api/users/me/password", { method: "PATCH", body: payload, token }),
};

export const uploadsApi = {
  discard: (url, token) =>
    apiRequest("/api/users/me/uploads/discard", { method: "POST", body: { url }, token }),
};

export const categoriesApi = {
  list: () => apiRequest("/api/categories"),
  create: (name, token) =>
    apiRequest("/api/categories", { method: "POST", body: { name }, token }),
  remove: (id, token) =>
    apiRequest(`/api/categories/${id}`, { method: "DELETE", token }),
};

export const campaignsApi = {
  list: ({ category_id, status, search } = {}, token) => {
    const params = new URLSearchParams();
    if (category_id && category_id !== "all") params.set("category_id", category_id);
    if (status && status !== "all") params.set("status", status);
    if (search?.trim()) params.set("search", search.trim());
    const qs = params.toString();
    return apiRequest(`/api/campaigns${qs ? `?${qs}` : ""}`, { token });
  },
  getById: (id, token) => apiRequest(`/api/campaigns/${id}`, { token }),
  create: (payload, token) =>
    apiRequest("/api/campaigns", { method: "POST", body: payload, token }),
  update: (id, payload, token) =>
    apiRequest(`/api/campaigns/${id}`, { method: "PATCH", body: payload, token }),
  resubmit: (id, token) =>
    apiRequest(`/api/campaigns/${id}/resubmit`, { method: "PATCH", token }),
  complete: (id, token) =>
    apiRequest(`/api/campaigns/${id}/complete`, { method: "PATCH", token }),
  deactivate: (id, token) =>
    apiRequest(`/api/campaigns/${id}/deactivate`, { method: "PATCH", token }),
  stats: () => apiRequest("/api/campaigns/stats"),
};

export const membershipsApi = {
  requestJoin: (campaignId, donation_plan, token) =>
    apiRequest(`/api/campaigns/${campaignId}/members`, {
      method: "POST",
      body: { donation_plan },
      token,
    }),
  listByCampaign: (campaignId, token) =>
    apiRequest(`/api/campaigns/${campaignId}/members`, { token }),
  updateStatus: (campaignId, memberId, status, token) =>
    apiRequest(`/api/campaigns/${campaignId}/members/${memberId}`, {
      method: "PATCH",
      body: { status },
      token,
    }),
  myMemberships: (token) => apiRequest("/api/my-memberships", { token }),
};

export const contributionsApi = {
  list: (campaignId, token) =>
    apiRequest(`/api/campaigns/${campaignId}/contributions`, { token }),
  create: (campaignId, payload, token) => {
    if (payload?.file) {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, val]) => {
        if (key === "file" || val === undefined || val === null) return;
        formData.append(key, String(val));
      });
      formData.append("image", payload.file);
      return apiRequest(`/api/campaigns/${campaignId}/contributions`, {
        method: "POST",
        body: formData,
        token,
        isFormData: true,
      });
    }
    return apiRequest(`/api/campaigns/${campaignId}/contributions`, {
      method: "POST",
      body: payload,
      token,
    });
  },
  verify: (campaignId, contribId, token) =>
    apiRequest(`/api/campaigns/${campaignId}/contributions/${contribId}/verify`, {
      method: "PATCH",
      token,
    }),
  remove: (campaignId, contribId, token) =>
    apiRequest(`/api/campaigns/${campaignId}/contributions/${contribId}`, {
      method: "DELETE",
      token,
    }),
  syncMidtrans: (contribId, token) =>
    apiRequest(`/api/payments/midtrans/contributions/${contribId}/sync`, {
      method: "POST",
      token,
    }),
  notifyMidtransWebhook: (payload) =>
    apiRequest("/api/payments/midtrans/notification", {
      method: "POST",
      body: payload,
    }),
};

export const proofsApi = {
  list: (campaignId, token) =>
    apiRequest(`/api/campaigns/${campaignId}/proofs`, { token }),
  create: (campaignId, { caption, file }, token) => {
    const formData = new FormData();
    if (caption) formData.append("caption", caption);
    formData.append("image", file);
    return apiRequest(`/api/campaigns/${campaignId}/proofs`, {
      method: "POST",
      body: formData,
      token,
      isFormData: true,
    });
  },
  verify: (campaignId, proofId, token) =>
    apiRequest(`/api/campaigns/${campaignId}/proofs/${proofId}/verify`, {
      method: "PATCH",
      token,
    }),
  remove: (campaignId, proofId, token) =>
    apiRequest(`/api/campaigns/${campaignId}/proofs/${proofId}`, {
      method: "DELETE",
      token,
    }),
};

export const reviewsApi = {
  list: (campaignId, token) =>
    apiRequest(`/api/campaigns/${campaignId}/reviews`, { token }),
  create: (campaignId, payload, token) =>
    apiRequest(`/api/campaigns/${campaignId}/reviews`, {
      method: "POST",
      body: payload,
      token,
    }),
};

export const qualificationsApi = {
  create: (payload, token) =>
    apiRequest("/api/leader-qualifications", {
      method: "POST",
      body: payload,
      token,
    }),
  me: (token) => apiRequest("/api/leader-qualifications/me", { token }),
  list: (status, token) => {
    const qs = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
    return apiRequest(`/api/leader-qualifications${qs}`, { token });
  },
  review: (id, payload, token) =>
    apiRequest(`/api/leader-qualifications/${id}/review`, {
      method: "PATCH",
      body: payload,
      token,
    }),
};
