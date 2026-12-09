let selectedCategoryId = "";
let searchQuery = "";
let currentPage = 0;      // página actual del catálogo (el backend empieza en 0)
let currentRecipes = []; // recetas visibles, para saber el título al planificar o borrar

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
            currentPage = 0; // un filtro nuevo empieza siempre en la primera página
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
    params.append("page", currentPage);

    try {
        // GET /api/recipes devuelve { content: [...], page: { number, totalPages, ... } }
        const pageData = await apiRequest(`/recipes?${params}`);
        const recipes = pageData.content;
        currentRecipes = recipes;

        // El botón "+" solo se muestra con sesión iniciada (el planificador es privado)
        const canPlan = isAuthenticated();

        // El administrador puede editar y borrar cualquier receta desde el catálogo
        const canManage = isAdmin();

        renderPagination(pageData.page);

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
                const shortDesc = desc.length > 80 ? desc.substring(0, 80) + "..." : desc;
                // Si tiene imagen en BD usamos el endpoint de la imagen; si no, la imagen por defecto
                const imgUrl = receta.hasImage ? `/api/recipes/${receta.id}/image` : "img/plato.png";
                // difficulty es opcional en RecipeRequest, por eso puede llegar null
                const difficultyText = DIFFICULTY_LABELS[receta.difficulty] || "Sin indicar";
                const categoryName = receta.category ? receta.category.name : "";

                return `
          <div class="col-sm-6 col-xl-4 mb-5">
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
                <p class="tarjeta-datos">
                  ${receta.preparationTime} min · ${escapeHtml(difficultyText)} · ${escapeHtml(receta.authorName)}
                </p>
                ${canPlan ? `
                  <div class="tarjeta-acciones">
                    <button type="button" class="enlace-accion btn-add-plan" data-recipe-id="${receta.id}">+ Planificar</button>
                    ${canManage ? `
                      <a href="recipe-form.html?id=${receta.id}" class="enlace-accion">Editar</a>
                      <button type="button" class="enlace-accion enlace-borrar btn-delete-recipe" data-recipe-id="${receta.id}">Borrar</button>
                    ` : ""}
                  </div>
                ` : ""}
              </div>
            </article>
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
        document.getElementById("pagination").innerHTML = "";
    }
}

// Borrado desde el catálogo (solo lo ve el administrador). Después se recarga la página
// actual del catálogo para que la paginación siga cuadrando
async function deleteRecipe(id) {
    const receta = currentRecipes.find((r) => r.id === id);
    const confirmed = await confirmAction(`Vas a eliminar "${receta.title}". No se podrá recuperar.`);
    if (!confirmed) return;

    const alertContainer = document.getElementById("alert-container");
    try {
        await apiRequest(`/recipes/${id}`, { method: "DELETE" });
        // Si era la última receta de una página, volvemos a la anterior
        if (currentRecipes.length === 1 && currentPage > 0) currentPage--;
        alertContainer.innerHTML = `<div class="text-center mensaje-exito mb-4" role="alert">Receta eliminada correctamente.</div>`;
        loadRecipes();
    } catch (err) {
        alertContainer.innerHTML = `<div class="text-center mensaje-error mb-4" role="alert">${escapeHtml(err.message)}</div>`;
    }
}

// Botones Anterior / Siguiente. pageInfo = { number, totalPages } (number empieza en 0)
function renderPagination(pageInfo) {
    const pagination = document.getElementById("pagination");

    // Con una sola página (o ninguna) no hace falta paginación
    if (pageInfo.totalPages <= 1) {
        pagination.innerHTML = "";
        return;
    }

    const isFirst = pageInfo.number === 0;
    const isLast = pageInfo.number >= pageInfo.totalPages - 1;

    pagination.innerHTML = `
        <button type="button" class="btn" data-page="${pageInfo.number - 1}" ${isFirst ? "disabled" : ""}>&lsaquo; Anterior</button>
        <span class="text-muted">Página ${pageInfo.number + 1} de ${pageInfo.totalPages}</span>
        <button type="button" class="btn" data-page="${pageInfo.number + 1}" ${isLast ? "disabled" : ""}>Siguiente &rsaquo;</button>
    `;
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
            currentPage = 0; // una búsqueda nueva empieza siempre en la primera página
            loadRecipes();
        });

        // Al vaciar el buscador (borrando o con su X) se quita la búsqueda sin tener que pulsar Intro
        searchInput.addEventListener("input", () => {
            if (searchInput.value.trim() === "" && searchQuery !== "") {
                searchQuery = "";
                currentPage = 0;
                loadRecipes();
            }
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
        if (planBtn) {
            const recipeId = Number(planBtn.dataset.recipeId);
            const receta = currentRecipes.find((r) => r.id === recipeId);
            openPlanModal(recipeId, receta.title); // función de plan-modal.js
            return;
        }

        // Botón "Borrar" (solo aparece para el administrador)
        const deleteBtn = e.target.closest(".btn-delete-recipe");
        if (deleteBtn) deleteRecipe(Number(deleteBtn.dataset.recipeId));
    });

    // Cambio de página: carga la nueva página y vuelve arriba para ver las recetas desde el principio
    document.getElementById("pagination").addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-page]");
        if (!btn) return;
        currentPage = Number(btn.dataset.page);
        loadRecipes();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    loadCategories();
    loadRecipes();
});