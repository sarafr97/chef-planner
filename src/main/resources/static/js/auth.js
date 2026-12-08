//Para guardar los datos del usuario en el navegador (localStorage) y dibujar el menú de usuario en la barra superior de todas las páginas

// El backend devuelve UserAuthResponse: { token, user: { id, name, email, role } }
function saveSession(authResponse) {
    localStorage.setItem("gc_token", authResponse.token);
    localStorage.setItem("gc_user", JSON.stringify(authResponse.user));
}

function getCurrentUser() {
    const raw = localStorage.getItem("gc_user");
    return raw ? JSON.parse(raw) : null;
}

function isAuthenticated() {
    return Boolean(localStorage.getItem("gc_token"));
}

function isAdmin() {
    const user = getCurrentUser();
    return user && user.role === "ADMIN";
}

function logout() {
    localStorage.removeItem("gc_token");
    localStorage.removeItem("gc_user");
    window.location.href = "index.html";
}

function renderAuthNav() {
    const container = document.getElementById("auth-nav-container");
    if (!container) return;

    const user = getCurrentUser();

    if (user) {
        // Con sesión: enlaces al planificador y a la lista de la compra, y menú del usuario
        container.innerHTML = `
      <div class="d-flex flex-column flex-md-row align-items-md-center gap-2 gap-md-4">
        <a class="nav-link" href="meal-planner.html">Planificador</a>
        <a class="nav-link" href="shopping-list.html">Lista de la compra</a>

        <div class="dropdown">
          <button class="btn dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
            Hola, ${escapeHtml(user.name)}
          </button>

          <ul class="dropdown-menu dropdown-menu-end shadow mt-2 menu-usuario">
            <li><a class="dropdown-item" href="recipe-form.html">Nueva receta</a></li>
            <li><a class="dropdown-item" href="my-recipes.html">Mis recetas</a></li>
            <li><hr class="dropdown-divider"></li>
            <li>
              <button class="dropdown-item d-flex align-items-center" type="button" onclick="logout()">
                <img src="img/cerrar_sesion.png" alt="" class="me-2" style="width: 15px; height: 15px;">
                Cerrar sesión
              </button>
            </li>
          </ul>
        </div>
      </div>
    `;
    } else {
        // Sin sesión: registro e inicio de sesión
        container.innerHTML = `
      <div class="d-flex flex-column flex-md-row align-items-md-center gap-2 gap-md-4">
        <a class="nav-link" href="register.html">Registrarse</a>
        <a href="login.html" class="btn btn-principal">Iniciar sesión</a>
      </div>
    `;
    }
}

function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Buscador de la cabecera en las páginas que no son el catálogo:
// al pulsar Enter lleva al catálogo con la búsqueda hecha
function initNavSearch() {
    const form = document.getElementById("nav-search-form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = document.getElementById("nav-search-input").value.trim();
        window.location.href = q ? `index.html?q=${encodeURIComponent(q)}` : "index.html";
    });
}

// Se ejecuta automáticamente en cuanto carga cualquier HTML que incluya auth.js
document.addEventListener("DOMContentLoaded", () => {
    renderAuthNav();
    initNavSearch();
});