const DIFFICULTY_LABELS = {
    EASY: "Fácil",
    MEDIUM: "Media",
    HARD: "Difícil",
};

// Barra lateral de categorías: cada una lleva al catálogo filtrado por ella
async function loadCategoriesBar() {
    const nav = document.getElementById("categories-nav");
    if (!nav) return;

    try {
        const categories = await apiRequest("/categories");
        categories.forEach((cat) => {
            const link = document.createElement("a");
            link.href = `index.html?categoryId=${cat.id}`;
            link.className = "cat-link";
            link.textContent = cat.name;
            nav.appendChild(link);
        });
    } catch (err) {
        console.error("Error cargando categorías:", err);
    }
}

async function loadRecipeDetail() {
    const params = new URLSearchParams(window.location.search);
    const recipeId = params.get("id");

    if (!recipeId) {
        window.location.href = "index.html";
        return;
    }

    const container = document.getElementById("recipe-detail-container");

    try {
        const receta = await apiRequest(`/recipes/${recipeId}`);
        document.title = `${receta.title} - Chef Planner`;

        // Campos de RecipeDetailResponse: author { id, name }, category { id, name },
        // ingredients [ { ingredientId, name, quantity, unit } ]
        const imgUrl = receta.hasImage ? `/api/recipes/${receta.id}/image` : "img/plato.png";
        const difficultyText = DIFFICULTY_LABELS[receta.difficulty] || "Sin indicar";

        // Puede gestionarla el autor o un ADMIN (mismo criterio que RecipeService)
        const currentUser = getCurrentUser();
        const canManage = currentUser && (currentUser.id === receta.author.id || isAdmin());
        // Cualquier usuario con sesión puede planificar la receta, sea suya o no
        const canPlan = isAuthenticated();

        const ingredientsHtml = receta.ingredients
            .map((ing) => `
              <li>
                <span>${escapeHtml(ing.name)}</span>
                <span class="fw-semibold">${formatAmount(ing.quantity, ing.unit)}</span>
              </li>
            `)
            .join("");

        container.innerHTML = `
      <!-- IMAGEN -->
      <div class="col-lg-5">
        <img src="${imgUrl}"
             onerror="this.src='img/plato.png'"
             class="detalle-imagen"
             alt="${escapeHtml(receta.title)}">
      </div>

      <!-- DATOS DE LA RECETA -->
      <div class="col-lg-7">
        <span class="tarjeta-categoria">${escapeHtml(receta.category.name)}</span>
        <h1 class="detalle-titulo">${escapeHtml(receta.title)}</h1>

        <p class="tarjeta-datos">
          ${receta.preparationTime} min · ${escapeHtml(difficultyText)} · ${receta.servings} raciones · Por ${escapeHtml(receta.author.name)}
        </p>

        <div class="tarjeta-acciones mb-4">
          ${canPlan ? `<button type="button" class="enlace-accion" id="add-to-plan-btn">+ Planificar</button>` : ""}
          ${canManage ? `
            <a href="recipe-form.html?id=${receta.id}" class="enlace-accion">Editar</a>
            <button type="button" class="enlace-accion enlace-borrar" id="delete-recipe-btn">Borrar</button>
          ` : ""}
        </div>

        <p class="detalle-descripcion">${escapeHtml(receta.description || "Sin descripción.")}</p>

        <h2 class="detalle-seccion">Ingredientes</h2>
        <ul class="lista-ingredientes">
          ${ingredientsHtml}
        </ul>

        <h2 class="detalle-seccion">Preparación</h2>
        <p class="detalle-pasos">${escapeHtml(receta.steps)}</p>
      </div>
    `;

        // Botón "+ Planificar": abre el modal de plan-modal.js
        const addToPlanBtn = document.getElementById("add-to-plan-btn");
        if (addToPlanBtn) {
            addToPlanBtn.addEventListener("click", () => openPlanModal(receta.id, receta.title));
        }

        // Evento de borrado si es el dueño
        const deleteBtn = document.getElementById("delete-recipe-btn");
        if (deleteBtn) {
            deleteBtn.addEventListener("click", async () => {
                const confirmed = await confirmAction(`Vas a eliminar "${receta.title}". No se podrá recuperar.`);
                if (!confirmed) return;
                try {
                    await apiRequest(`/recipes/${receta.id}`, { method: "DELETE" });
                    sessionStorage.setItem("gc_flash_success", "Receta eliminada correctamente.");
                    window.location.href = "my-recipes.html";
                } catch (err) {
                    const alertContainer = document.getElementById("alert-container");
                    if (alertContainer) {
                        alertContainer.innerHTML = `<div class="text-center mensaje-error mb-4">${escapeHtml(err.message)}</div>`;
                    }
                }
            });
        }
    } catch (err) {
        container.innerHTML = `
      <div class="col-12 text-center">
        <div class="mensaje-error mb-3">${escapeHtml(err.message)}</div>
        <a href="index.html" class="btn">Volver al inicio</a>
      </div>
    `;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const flashMsg = sessionStorage.getItem("gc_flash_success");
    if (flashMsg) {
        const alertContainer = document.getElementById("alert-container");
        if (alertContainer) {
            alertContainer.innerHTML = `<div class="text-center mensaje-exito mb-4" role="alert">${escapeHtml(flashMsg)}</div>`;
        }
        sessionStorage.removeItem("gc_flash_success");
    }

    loadCategoriesBar();
    loadRecipeDetail();
});