
import axios from "axios";

const apiService = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 30000,
});

// Request interceptor – attach JWT and handle FormData
apiService.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Allow the browser to set multipart boundary automatically
        if (config.data instanceof FormData) {
            delete config.headers["Content-Type"];

            if (typeof config.headers.delete === "function") {
                config.headers.delete("Content-Type");
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor – common error handling
apiService.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            if (window.location.pathname !== "/admin/login") {
                window.location.href = "/admin/login";
            }
        }

        return Promise.reject(error);
    }
);

export default apiService;
