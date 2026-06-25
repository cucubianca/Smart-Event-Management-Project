import axios from "axios";

//const api = axios.create({
//  baseURL: "http://localhost:5266/api",
//});
const api = axios.create({
  baseURL: "http://localhost:5266/api",
});

// to automatically attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
