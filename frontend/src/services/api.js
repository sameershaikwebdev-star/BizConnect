import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api",

    headers: {
        "Content-Type": "application/json",
    },
});

// ============================================================
// REQUEST INTERCEPTOR
// ============================================================
// Automatically attaches JWT to every request.
//
// Example:
//
// GET /products
//
// becomes:
//
// Authorization: Bearer eyJhbGciOi...
// ============================================================

api.interceptors.request.use(
    (config) => {
        const token =
            localStorage.getItem("bizconnectToken");

        if (token) {
            config.headers.Authorization =
                `Bearer ${token}`;
        }

        return config;
    },

    (error) => {
        return Promise.reject(error);
    }
);

// ============================================================
// RESPONSE INTERCEPTOR
// ============================================================
// If backend says JWT is invalid/expired:
//
// 401
//   ↓
// remove authentication
//   ↓
// redirect to login
// ============================================================

api.interceptors.response.use(
    (response) => {
        return response;
    },

    (error) => {
        if (error.response?.status === 401) {

            localStorage.removeItem(
                "bizconnectUser"
            );

            localStorage.removeItem(
                "bizconnectToken"
            );

            if (
                window.location.pathname !==
                "/login"
            ) {
                window.location.href = "/login";
            }
        }

        return Promise.reject(error);
    }
);

export default api;