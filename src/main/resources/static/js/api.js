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

    // 401 con token enviado = sesión caducada o token inválido → cerramos sesión.
    // 401 sin token (p. ej. login con contraseña incorrecta) → seguimos abajo y se lanza
    // el error con el mensaje del backend, para que login.js lo pueda mostrar.
    if (response.status === 401 && token) {
        localStorage.removeItem("gc_token");
        localStorage.removeItem("gc_user");
        window.location.href = "login.html";
        throw new Error("Tu sesión ha caducado. Vuelve a iniciar sesión.");
    }

    if (response.status === 204) {
        return null;
    }

    const contentType = response.headers.get("content-type") || "";
    // "json" cubre application/json y application/problem+json (los errores de tu backend)
    const data = contentType.includes("json")
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        // El backend responde con ProblemDetail (RFC 7807): campos "title", "detail"
        // y, en errores de validación (@Valid), un mapa "errores" { campo: mensaje }.
        let message = `Error ${response.status}`;
        if (typeof data === "object") {
            if (data.errores) {
                message = Object.values(data.errores).join(" ");
            } else {
                message = data.detail || data.title || message;
            }
        }
        throw new Error(message);
    }

    return data;
}
