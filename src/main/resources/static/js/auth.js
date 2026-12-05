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
        container.innerHTML = `
      <div class="dropdown">
        <button class="btn btn-login dropdown-toggle d-inline-flex align-items-center" type="button" data-bs-toggle="dropdown" aria-expanded="false">
          <img src="img/usuario.png" alt="Usuario" class="me-2" style="width: 20px; height: 20px; object-fit: contain;">
          Hola, ${escapeHtml(user.name)}
        </button>

        <ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-2" style="background-color: #FFFFFC;">
          <li>
            <a class="dropdown-item py-2 fw-semibold" href="recipe-form.html" style="color: #332312;">
              <img src="img/mas.png" alt="Crear" class="me-2" style="width: 15px; height: 15px;">
              Nueva receta
            </a>
          </li>
          <li>
            <a class="dropdown-item py-2 fw-semibold" href="my-recipes.html" style="color: #332312;">
              <img src="img/mis_recetas.png" alt="Recetas" class="me-2" style="width: 15px; height: 15px;">
              Mis recetas
            </a>
          </li>
          <li>
            <a class="dropdown-item py-2 fw-semibold" href="meal-planner.html" style="color: #332312;">
              Planificador semanal
            </a>
          </li>
          <li>
            <a class="dropdown-item py-2 fw-semibold" href="shopping-list.html" style="color: #332312;">
              Lista de la compra
            </a>
          </li>
          <li><hr class="dropdown-divider"></li>
          <li>
            <button class="dropdown-item py-2 fw-bold" type="button" onclick="logout()">
              <img src="img/cerrar_sesion.png" alt="Cerrar sesión" class="me-2" style="width: 15px; height: 15px;">
              Cerrar sesión
            </button>
          </li>
        </ul>
      </div>
    `;
    } else {
        // Si es visitante, pintamos tu botón de login
        container.innerHTML = `
      <a href="login.html" class="btn d-inline-flex align-items-center btn-login">
        <img src="img/usuario.png" alt="Login" class="me-2" style="width: 20px; height: 20px; object-fit: contain;">
        login
      </a>
    `;
    }
}

function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Se ejecuta automáticamente en cuanto carga cualquier HTML que incluya auth.js
document.addEventListener("DOMContentLoaded", renderAuthNav);
