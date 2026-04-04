import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000",
  timeout: 15000,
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
  (error) => {
    // keep original backend error for UI to handle
    return Promise.reject(error);
  }
);

// Admin APIs
export const fetchReviewFraudClaims = () =>
  api.get("/api/admin/review-fraud-claims");

export const updateClaimDecision = (claimId, decision, note = "") =>
  api.patch(`/api/admin/claims/${claimId}/decision`, { decision, note });

// Notifications APIs
export const fetchMyNotifications = () => api.get("/api/notifications/my");
export const markNotificationRead = (id) =>
  api.patch(`/api/notifications/${id}/read`);
export const markAllNotificationsRead = () =>
  api.patch("/api/notifications/read-all");

export default api;