import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
});

// Attaches JWT token to every request automatically
api.interceptors.request.use(
    (config) => {
        const auth = localStorage.getItem("auth");
        if (auth) {
            const parsed = JSON.parse(auth);
            let token = parsed?.jwtToken;

            // Fix: backend stores token as "springBootEcom=eyJ..."
            // We need only the part after "="
            if (token && token.includes("=")) {
                token = token.split("=")[1];
            }

            if (token) {
                config.headers["Authorization"] = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Handles token expiry - logs out user if 401 received
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error?.response?.status === 401) {
            localStorage.removeItem("auth");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

export default api;