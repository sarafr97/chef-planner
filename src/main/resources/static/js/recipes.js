let selectedCategoryId = "";
let searchQuery = "";
let currentRecipes = []; // recetas visibles, para saber el título al pulsar "+"

const DIFFICULTY_LABELS = {
    EASY: "Fácil",
    MEDIUM: "Media",
    HARD: "Difícil",
};

async function loadCategories() {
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

            if (selectedCategoryId && String(cat.id) === String(selectedCategoryId)) {
                const allLink = nav.querySelector('[data-category-id=""]');
                if (allLink) allLink.classList.remove("active");
                link.classList.add("active");
            }

            nav.appendChild(link);
        });

        nav.addEventListener("click", (e) => {
            const link = e.target.closest(".cat-link");
            if (!link) return;
            e.preventDefault();

            nav.querySelectorAll(".cat-link").forEach((el) => el.classList.remove("active"));
            link.classList.add("active");

            selectedCategoryId = link.dataset.categoryId;
            loadRecipes();
        });
    } catch (err) {
        console.error("Error cargando categorías:", err);
    }
}

async function loadRecipes() {
    const grid = document.getElementById("recipes-grid");
    if (!grid) return;

    const params = new URLSearchParams();
    if (selectedCategoryId) params.append("categoryId", selectedCategoryId);
    if (searchQuery) params.append("q", searchQuery);

    const queryString = params.toString();
    const endpoint = queryString ? `/recipes?${queryString}` : "/recipes";

    try {
        // GET /api/recipes devuelve un Page de Spring: las recetas van en "content"
        const pageData = await apiRequest(endpoint);
        const recipes = pageData.content;
        currentRecipes = recipes;

        // El botón "+" solo se muestra con sesión iniciada (el planificador es privado)
        const canPlan = isAuthenticated();

        if (recipes.length === 0) {
            grid.innerHTML = `
        <div class="col-12 text-center">
          <p class="text-muted">No hay recetas disponibles todavía.</p>
        </div>
            `;
            return;
        }

        grid.innerHTML = recipes
            .map((receta) => {
                const desc = receta.description || "";
                const shortDesc = desc.length > 60 ? desc.substring(0, 60) + "..." : desc;
                // Si tiene imagen en BD usamos tu endpoint dedicado; si no, tu imagen por defecto
                const imgUrl = receta.hasImage ? `/api/recipes/${receta.id}/image` : "img/plato.png";
                // difficulty es opcional en RecipeRequest, por eso puede llegar null
                const difficultyText = DIFFICULTY_LABELS[receta.difficulty] || "Sin indicar";

                return `
          <div class="col-md-6 col-lg-4 mb-4">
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

              <div class="card-footer bg-transparent text-muted small d-flex justify-content-between align-items-center py-2">
                ${canPlan ? `
                  <button type="button" class="btn btn-card btn-sm btn-add-plan" data-recipe-id="${receta.id}" title="Añadir al planificador">
                    <img src="img/mas.png" alt="" class="me-1" style="width: 12px; height: 12px; object-fit: contain;">
                    Planificar
                  </button>
                ` : "<span></span>"}
                <span>Subido por: ${escapeHtml(receta.authorName)}</span>
              </div>
            </div>
          </div>
        `;
            })
            .join("");
    } catch (err) {
        grid.innerHTML = `
      <div class="col-12 text-center">
        <div class="mensaje-error">${escapeHtml(err.message)}</div>
      </div>
    `;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    // Capturamos el envío del formulario buscador sin recargar toda la página
    const searchForm = document.getElementById("search-form");
    const searchInput = document.getElementById("search-input");

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("categoryId")) {
        selectedCategoryId = urlParams.get("categoryId");
    }
    if (urlParams.get("q")) {
        searchQuery = urlParams.get("q");
        if (searchInput) searchInput.value = searchQuery;
    }

    if (searchForm && searchInput) {
        searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            searchQuery = searchInput.value.trim();
            loadRecipes();
        });
    }

    const flashMsg = sessionStorage.getItem("gc_flash_success");
    if (flashMsg) {
        const alertContainer = document.getElementById("alert-container");
        if (alertContainer) {
            alertContainer.innerHTML = `<div class="text-center mensaje-exito mb-4" role="alert">${escapeHtml(flashMsg)}</div>`;
        }
        sessionStorage.removeItem("gc_flash_success");
    }

    // Delegación de eventos: las tarjetas se crean de nuevo en cada loadRecipes()
    document.getElementById("recipes-grid").addEventListener("click", (e) => {
        const planBtn = e.target.closest(".btn-add-plan");
        if (!planBtn) return;
        const recipeId = Number(planBtn.dataset.recipeId);
        const receta = currentRecipes.find((r) => r.id === recipeId);
        openPlanModal(recipeId, receta.title); // función de plan-modal.js
    });

    loadCategories();
    loadRecipes();
});