
import axios from "axios";

const apiService = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 30000,
});

// Attach the correct token
apiService.interceptors.request.use(
    (config) => {
        const isCustomerRequest =
            config.url?.includes("/customer/") ||
            config.url?.includes("/public/");

        const token = isCustomerRequest
            ? localStorage.getItem("customerToken")
            : localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        } else {
            delete config.headers.Authorization;
        }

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

// Common error handling
apiService.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            const isCustomerRequest =
                error.config?.url?.includes("/customer/");

            if (isCustomerRequest) {
                localStorage.removeItem("customerToken");
                localStorage.removeItem("customerName");
                localStorage.removeItem("customerPhone");

                if (
                    window.location.pathname.startsWith("/customer") &&
                    window.location.pathname !== "/customer/login"
                ) {
                    window.location.href = "/customer/login";
                }
            } else {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                if (window.location.pathname !== "/admin/login") {
                    window.location.href = "/admin/login";
                }
            }
        }

        return Promise.reject(error);
    }
);

export default apiService;
