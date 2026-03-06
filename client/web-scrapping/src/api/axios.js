import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
  headers: { "Content-Type": "application/json" },
});

/**
 * Setter que el store llama al inicializarse y cada vez que el
 * auth state cambia. Evita el import circular store ↔ axios.
 */
let _getToken = () => null;

export const setTokenGetter = (fn) => {
  _getToken = fn;
};

/**
 * Interceptor de REQUEST — lee el token a través del getter lazy.
 */
api.interceptors.request.use(
  (config) => {
    const token = _getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Interceptor de RESPONSE — log de 401.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("⚠️ 401 — Token inválido o expirado");
    }
    return Promise.reject(error);
  }
);

export default api;