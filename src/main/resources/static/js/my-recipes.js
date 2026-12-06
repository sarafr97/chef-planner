let allMyRecipes = [];
let selectedCategoryId = "";
let searchQuery = "";

const DIFFICULTY_LABELS = {
    EASY: "Fácil",
    MEDIUM: "Media",
    HARD: "Difícil",
};

function showAlert(message, type = "success") {
    const alertContainer = document.getElementById("alert-container");
    if (!alertContainer) return;
    const cssClass = type === "error" ? "mensaje-error" : "mensaje-exito";
    alertContainer.innerHTML = `<div class="text-center ${cssClass} mb-4" role="alert">${escapeHtml(message)}</div>`;
}

async function loadCategoriesBar() {
    const nav = document.getElementById("categories-nav");
    if (!nav) return;

    try {
        const categories = await apiRequest("/categories");
        categories.forEach((cat) => {
            const link = document.createElement("a");
            link.href = "#";
            link.className = "cat-link";
            link.dataset.categoryId = cat.id;
            link.textContent = cat.name;
            nav.appendChild(link);
        });

        nav.addEventListener("click", (e) => {
            const link = e.target.closest(".cat-link");
            if (!link) return;
            e.preventDefault();

            nav.querySelectorAll(".cat-link").forEach((el) => el.classList.remove("active"));
            link.classList.add("active");

            selectedCategoryId = link.dataset.categoryId;
            renderMyRecipes();
        });
    } catch (err) {
        console.error("Error cargando categorías:", err);
    }
}

function renderMyRecipes() {
    const grid = document.getElementById("my-recipes-grid");
    if (!grid) return;

    const filtered = allMyRecipes.filter((receta) => {
        const matchesCat =
            !selectedCategoryId || String(receta.category.id) === selectedCategoryId;
        const matchesSearch =
            !searchQuery || receta.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
      <div class="col-12 text-center">
        <p class="text-muted">${allMyRecipes.length === 0
            ? "Todavía no has creado ninguna receta."
            : "Ninguna de tus recetas coincide con la búsqueda."}</p>
      </div>
    `;
        return;
    }

    grid.innerHTML = filtered
        .map((receta) => {
            const desc = receta.description || "";
            const shortDesc = desc.length > 60 ? desc.substring(0, 60) + "..." : desc;
            const imgUrl = receta.hasImage ? `/api/recipes/${receta.id}/image` : "img/plato.png";
            const difficultyText = DIFFICULTY_LABELS[receta.difficulty] || "Sin indicar";

            return `
        <div class="col-md-6 col-lg-4 mb-4" id="recipe-card-${receta.id}">
          <div class="card h-100 shadow-sm overflow-hidden">
            <div class="row g-0 h-100">
              <div class="col-7 d-flex flex-column justify-content-between">
                <div class="card-body p-3">
                  <h5 class="card-title">
                    <a href="recipe-detail.html?id=${receta.id}" class="text-decoration-none titulo">
                      ${escapeHtml(receta.title)}
                    </a>
                  </h5>

                  <p class="card-text text-muted small" style="font-size: 0.85rem;">
                    ${escapeHtml(shortDesc)}
                  </p>

                  <div class="d-flex flex-column gap-1 text-secondary small mt-2">
                    <span>
                      <img src="img/temporizador.png" alt="Tiempo" class="me-2" style="width: 15px; height: 15px; object-fit: contain;">
                      ${receta.preparationTime} min
                    </span>

                    <span>
                      <img src="img/dificil.png" alt="Dificultad" class="me-2" style="width: 15px; height: 15px; object-fit: contain;">
                      Dificultad: ${escapeHtml(difficultyText)}
                    </span>
                  </div>
                </div>
              </div>

              <div class="col-5 d-flex align-items-center justify-content-center p-2">
                <img src="${imgUrl}"
                     onerror="this.src='img/plato.png'"
                     class="img-fluid rounded-2"
                     alt="${escapeHtml(receta.title)}"
                     style="height: 160px; width: 160px; object-fit: cover;">
              </div>
            </div>

            <!-- PIE DE TARJETA: BOTONES DE EDICIÓN Y BORRADO -->
            <div class="card-footer bg-transparent border-top d-flex justify-content-between align-items-center py-2">
              <div class="d-flex gap-2">
                <a href="recipe-form.html?id=${receta.id}" class="btn btn-card" title="Editar receta">
                  Editar
                </a>

                <button type="button"
                        class="btn btn-card"
                        onclick="deleteRecipe(${receta.id})"
                        title="Eliminar receta">
                  Borrar
                </button>
              </div>

              <button type="button" class="btn btn-card btn-add-plan" data-recipe-id="${receta.id}" title="Añadir al planificador">
                <img src="img/mas.png" alt="" class="me-1" style="width: 12px; height: 12px; object-fit: contain;">
                Planificar
              </button>
            </div>
          </div>
        </div>
      `;
        })
        .join("");
}

async function deleteRecipe(id) {
    if (!confirm("¿Estás segura de que quieres eliminar esta receta? No se podrá recuperar.")) {
        return;
    }

    try {
        await apiRequest(`/recipes/${id}`, { method: "DELETE" });
        allMyRecipes = allMyRecipes.filter((r) => r.id !== id);
        renderMyRecipes();
        showAlert("Receta eliminada correctamente.", "success");
    } catch (err) {
        showAlert(err.message, "error");
    }
}

async function loadMyRecipes() {
    const grid = document.getElementById("my-recipes-grid");
    try {
        allMyRecipes = await apiRequest("/recipes/mine");
        renderMyRecipes();
    } catch (err) {
        if (grid) {
            grid.innerHTML = `
        <div class="col-12 text-center">
          <div class="mensaje-error">${escapeHtml(err.message)}</div>
        </div>
      `;
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (!isAuthenticated()) {
        window.location.href = "login.html";
        return;
    }

    const flashMsg = sessionStorage.getItem("gc_flash_success");
    if (flashMsg) {
        showAlert(flashMsg, "success");
        sessionStorage.removeItem("gc_flash_success");
    }

    // Avisos de error que llegan desde otra página (p. ej. recipe-form sin permiso)
    const flashError = sessionStorage.getItem("gc_flash_error");
    if (flashError) {
        showAlert(flashError, "error");
        sessionStorage.removeItem("gc_flash_error");
    }

    const searchForm = document.getElementById("my-search-form");
    const searchInput = document.getElementById("my-search-input");
    if (searchForm && searchInput) {
        // Las recetas ya están en memoria (allMyRecipes), así que se filtra mientras se escribe
        searchInput.addEventListener("input", () => {
            searchQuery = searchInput.value.trim();
            renderMyRecipes();
        });
        // Enter en el buscador no debe recargar la página
        searchForm.addEventListener("submit", (e) => e.preventDefault());
    }

    // Botón "Planificar": delegación de eventos, porque las tarjetas se
    // vuelven a crear en cada renderMyRecipes()
    document.getElementById("my-recipes-grid").addEventListener("click", (e) => {
        const planBtn = e.target.closest(".btn-add-plan");
        if (!planBtn) return;
        const recipeId = Number(planBtn.dataset.recipeId);
        const receta = allMyRecipes.find((r) => r.id === recipeId);
        openPlanModal(recipeId, receta.title); // función de plan-modal.js
    });

    loadCategoriesBar();
    loadMyRecipes();
});
