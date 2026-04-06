import axios from "axios";

// Use Vercel env in production, localhost fallback in local dev
const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// Remove trailing slash if present (safety)
const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

const api = axios.create({
  // Keep /api here so all requests can use clean endpoint paths
  baseURL: `${API_BASE_URL}/api`,
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token on every request
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Optional: central response/error handling
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

// Admin APIs
export const fetchReviewFraudClaims = () =>
  api.get("/admin/review-fraud-claims");

export const updateClaimDecision = (claimId, decision, note = "") =>
  api.patch(`/admin/claims/${claimId}/decision`, { decision, note });

// Notifications APIs
export const fetchMyNotifications = () => api.get("/notifications/my");
export const markNotificationRead = (id) =>
  api.patch(`/notifications/${id}/read`);
export const markAllNotificationsRead = () =>
  api.patch("/notifications/read-all");

export default api;