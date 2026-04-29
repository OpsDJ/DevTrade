import axios from "axios";

const api = axios.create({
  baseURL: "/api"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("devtrade-token");
  if (token) config.headers["X-User-Id"] = token;
  return config;
});

export default api;
