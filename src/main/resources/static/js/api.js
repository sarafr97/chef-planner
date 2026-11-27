//Se encarga solo de pasarle tu token JWT a Spring Security en cada llamada protegida

const API_BASE = "/api";

async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("gc_token");
    const headers = { ...(options.headers || {}) };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    if (options.body && !(options.body instanceof FormData) && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        localStorage.removeItem("gc_token");
        localStorage.removeItem("gc_user");
        window.location.href = "login.html";
        return;
    }

    if (response.status === 204) {
        return null;
    }

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        const message =
            (typeof data === "object" && (data.detail || data.message)) ||
            `Error ${response.status}`;
        throw new Error(message);
    }

    return data;
}