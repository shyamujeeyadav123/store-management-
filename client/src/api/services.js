import apiClient from "./axios.js";

const unwrap = (promise) => promise.then((res) => res.data.data);

export const authApi = {
  register: (payload) => unwrap(apiClient.post("/auth/register", payload)),
  login: (payload) => unwrap(apiClient.post("/auth/login", payload)),
  me: () => unwrap(apiClient.get("/auth/me")),
  changePassword: (payload) => apiClient.post("/auth/change-password", payload),
  logout: () => apiClient.post("/auth/logout"),
};

export const adminApi = {
  dashboard: () => unwrap(apiClient.get("/admin/dashboard")),
  createUser: (payload) => unwrap(apiClient.post("/admin/users", payload)),
  createStore: (payload) => unwrap(apiClient.post("/admin/stores", payload)),
  listUsers: (params) => unwrap(apiClient.get("/admin/users", { params })),
  getUser: (id) => unwrap(apiClient.get(`/admin/users/${id}`)),
  listStores: (params) => unwrap(apiClient.get("/admin/stores", { params })),
  getStore: (id) => unwrap(apiClient.get(`/admin/stores/${id}`)),
};

export const storeApi = {
  list: (params) => unwrap(apiClient.get("/stores", { params })),
};

export const ratingApi = {
  submit: (payload) => unwrap(apiClient.post("/ratings", payload)),
  update: (id, payload) => unwrap(apiClient.put(`/ratings/${id}`, payload)),
};

export const ownerApi = {
  dashboard: () => unwrap(apiClient.get("/owner/dashboard")),
};
