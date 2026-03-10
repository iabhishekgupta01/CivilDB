import { apiClient } from "./apiClient";

export const authService = {
  signup: async ({ name, email, password, role }) => {
    const response = await apiClient.post("/auth/signup", { name, email, password, role });
    return response.data;
  },

  login: async ({ email, password }) => {
    const response = await apiClient.post("/auth/login", { email, password });
    return response.data;
  },

  me: async () => {
    const response = await apiClient.get("/auth/me");
    return response.data;
  },

  logout: async () => {
    const response = await apiClient.post("/auth/logout", {});
    return response.data;
  }
};
