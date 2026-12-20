import { apiRequest } from "@/lib/apiClient";

// Auth & User (/api/auth, /api/users)
export const authService = {
  register: (data) => apiRequest("/api/auth/register", { method: "POST", body: data }),
  login: (data) => apiRequest("/api/auth/login", { method: "POST", body: data }),
  me: () => apiRequest("/api/auth/me"),
  updateMe: (data) => apiRequest("/api/users/me", { method: "PATCH", body: data }),
};

// Categories (/api/categories)
export const categoryService = {
  list: () => apiRequest("/api/categories"),
  create: (data) => apiRequest("/api/categories", { method: "POST", body: data }),
  remove: (id) => apiRequest(`/api/categories/${id}`, { method: "DELETE" }),
};

// Campaigns (/api/campaigns)
export const campaignService = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    if (params.category_id) query.set("category_id", String(params.category_id));
    if (params.status) query.set("status", params.status);
    if (params.search) query.set("search", params.search);
    const qs = query.toString();
    return apiRequest(`/api/campaigns${qs ? `?${qs}` : ""}`);
  },
  getById: (id) => apiRequest(`/api/campaigns/${id}`),
  create: (data) => apiRequest("/api/campaigns", { method: "POST", body: data }),
  update: (id, data) => apiRequest(`/api/campaigns/${id}`, { method: "PATCH", body: data }),
  complete: (id) => apiRequest(`/api/campaigns/${id}/complete`, { method: "PATCH" }),
};

// Members & My Memberships (/api/campaigns/:id/members, /api/my-memberships)
export const memberService = {
  requestJoin: (campaignId, data) =>
    apiRequest(`/api/campaigns/${campaignId}/members`, { method: "POST", body: data }),
  list: (campaignId) => apiRequest(`/api/campaigns/${campaignId}/members`),
  updateStatus: (campaignId, memberId, status) =>
    apiRequest(`/api/campaigns/${campaignId}/members/${memberId}`, {
      method: "PATCH",
      body: { status },
    }),
  myMemberships: () => apiRequest("/api/my-memberships"),
};

// Contributions (/api/campaigns/:id/contributions)
export const contributionService = {
  list: (campaignId) => apiRequest(`/api/campaigns/${campaignId}/contributions`),
  create: (campaignId, data) =>
    apiRequest(`/api/campaigns/${campaignId}/contributions`, { method: "POST", body: data }),
  verify: (campaignId, contribId) =>
    apiRequest(`/api/campaigns/${campaignId}/contributions/${contribId}/verify`, {
      method: "PATCH",
    }),
};

// Proofs (/api/campaigns/:id/proofs)
export const proofService = {
  list: (campaignId) => apiRequest(`/api/campaigns/${campaignId}/proofs`),
  upload: (campaignId, formData) =>
    apiRequest(`/api/campaigns/${campaignId}/proofs`, {
      method: "POST",
      body: formData,
      isFormData: true,
    }),
  verify: (campaignId, proofId) =>
    apiRequest(`/api/campaigns/${campaignId}/proofs/${proofId}/verify`, { method: "PATCH" }),
  remove: (campaignId, proofId) =>
    apiRequest(`/api/campaigns/${campaignId}/proofs/${proofId}`, { method: "DELETE" }),
};

// Reviews (/api/campaigns/:id/reviews)
export const reviewService = {
  list: (campaignId) => apiRequest(`/api/campaigns/${campaignId}/reviews`),
  create: (campaignId, data) =>
    apiRequest(`/api/campaigns/${campaignId}/reviews`, { method: "POST", body: data }),
};

// Leader Qualifications (/api/leader-qualifications)
export const qualificationService = {
  create: (data) => apiRequest("/api/leader-qualifications", { method: "POST", body: data }),
  me: () => apiRequest("/api/leader-qualifications/me"),
  list: (status) =>
    apiRequest(`/api/leader-qualifications${status ? `?status=${status}` : ""}`),
  review: (id, data) =>
    apiRequest(`/api/leader-qualifications/${id}/review`, { method: "PATCH", body: data }),
};
