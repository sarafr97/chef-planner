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
            const shortDesc = desc.length > 80 ? desc.substring(0, 80) + "..." : desc;
            const imgUrl = receta.hasImage ? `/api/recipes/${receta.id}/image` : "img/plato.png";
            const difficultyText = DIFFICULTY_LABELS[receta.difficulty] || "Sin indicar";
            const categoryName = receta.category ? receta.category.name : "";

            return `
        <div class="col-sm-6 col-xl-4 mb-5" id="recipe-card-${receta.id}">
          <article class="tarjeta-receta">
            <a href="recipe-detail.html?id=${receta.id}" class="tarjeta-imagen">
              <img src="${imgUrl}"
                   onerror="this.src='img/plato.png'"
                   alt="${escapeHtml(receta.title)}"
                   loading="lazy">
            </a>

            <div class="tarjeta-cuerpo">
              <span class="tarjeta-categoria">${escapeHtml(categoryName)}</span>
              <h2 class="tarjeta-titulo">
                <a href="recipe-detail.html?id=${receta.id}">${escapeHtml(receta.title)}</a>
              </h2>
              <p class="tarjeta-descripcion">${escapeHtml(shortDesc)}</p>
              <p class="tarjeta-datos">${receta.preparationTime} min · ${escapeHtml(difficultyText)}</p>

              <!-- Acciones: planificar, editar y borrar -->
              <div class="tarjeta-acciones">
                <button type="button" class="enlace-accion btn-add-plan" data-recipe-id="${receta.id}">+ Planificar</button>
                <a href="recipe-form.html?id=${receta.id}" class="enlace-accion">Editar</a>
                <button type="button" class="enlace-accion enlace-borrar" onclick="deleteRecipe(${receta.id})">Borrar</button>
              </div>
            </div>
          </article>
        </div>
      `;
        })
        .join("");
}

async function deleteRecipe(id) {
    const receta = allMyRecipes.find((r) => r.id === id);
    const confirmed = await confirmAction(`Vas a eliminar "${receta.title}". No se podrá recuperar.`);
    if (!confirmed) return;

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