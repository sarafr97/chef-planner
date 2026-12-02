const DIFFICULTY_LABELS = {
    EASY: "Fácil",
    MEDIUM: "Media",
    HARD: "Difícil",
};

const UNIT_LABELS = {
    UNIT: "ud",
    G: "g",
    KG: "kg",
    ML: "ml",
    L: "l",
    TBSP: "cucharadas",
    TSP: "cucharaditas",
    PINCH: "pizca",
};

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
        document.title = `${receta.title} - Good cooking`;

        const imgUrl = receta.hasImage ? `/api/recipes/${receta.id}/image` : "img/plato.png";
        const difficultyText = DIFFICULTY_LABELS[receta.difficulty] || receta.difficulty;
        const authorName = receta.author?.name || receta.authorName || "Anónimo";
        const authorId = receta.author?.id ?? receta.authorId;
        const categoryName = receta.category?.name || receta.categoryName || "Sin categoría";

        // Comprobamos si el usuario logueado es el dueño de la receta o ADMIN
        const currentUser = getCurrentUser();
        const canManage =
            currentUser && (currentUser.id === receta.authorId || currentUser.role === "ADMIN");

        const ingredientsHtml =
            receta.ingredients && receta.ingredients.length > 0
                ? receta.ingredients
                    .map((ing) => {
                        const unitText = UNIT_LABELS[ing.unit] || ing.unit || "";
                        return `
              <li class="list-group-item d-flex justify-content-between align-items-center bg-transparent border-bottom" style="border-color: #736558 !important;">
                <span> ▹ ${escapeHtml(ing.ingredientName || ing.name)}</span>
                <span class="fw-bold">${escapeHtml(String(ing.quantity))} ${escapeHtml(unitText)}</span>
              </li>
            `;
                    })
                    .join("")
                : `<li class="list-group-item bg-transparent text-muted">No se han especificado ingredientes.</li>`;

        container.innerHTML = `
      <!-- CONTENEDOR DE LA IMAGEN -->
      <div class="col-lg-4 my-5 text-center">
        <img src="${imgUrl}"
             onerror="this.src='img/plato.png'"
             class="img-fluid rounded-2 shadow-sm"
             alt="${escapeHtml(receta.title)}"
             style="height: 300px; width: 300px; object-fit: cover;">
      </div>

      <!-- CONTENEDOR DE LA RECETA -->
      <div class="col-lg-8">
        <div class="carta-receta">
          <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
            <span class="badge etiqueta-categoria">${escapeHtml(categoryName)}</span>
            ${
            canManage
                ? `
              <div class="d-flex gap-2">
                <a href="recipe-form.html?id=${receta.id}" class="btn btn-card">Editar</a>
                <button type="button" class="btn btn-card" id="delete-recipe-btn">Borrar</button>
              </div>
            `
                : ""
        }
          </div>

          <h1 class="display-5 fw-bold mb-3 titulo">${escapeHtml(receta.title)}</h1>

          <p class="text-muted mb-4">
            Subido por: <strong>${escapeHtml(authorName)}</strong>
          </p>

          <div class="d-flex flex-wrap gap-4 pb-2 mb-4" style="max-width: fit-content;">
            <span>
              <img src="img/temporizador.png" alt="Tiempo" class="me-2" style="width: 15px; height: 15px; object-fit: contain;">
              Tiempo: ${receta.preparationTime} mins
            </span>

            <span>
              <img src="img/dificil.png" alt="Dificultad" class="me-2" style="width: 15px; height: 15px; object-fit: contain;">
              Dificultad: ${escapeHtml(difficultyText)}
            </span>

            ${
            receta.servings
                ? `<span>Raciones: ${receta.servings}</span>`
                : ""
        }
          </div>

          <h4 class="mt-4 mb-3 fw-bold titulo">Sobre este plato</h4>
          <p class="lead" style="color: #554332; white-space: pre-line;">
            ${escapeHtml(receta.description || "Sin descripción.")}
          </p>

          <hr class="my-4" style="border-color: #736558;">

          <h4 class="mb-3 fw-bold titulo">Ingredientes necesarios</h4>
          <ul class="list-group list-group-flush mb-4" style="max-width: 500px;">
            ${ingredientsHtml}
          </ul>

          <hr class="my-4" style="border-color: #736558;">

          <h4 class="mb-3 fw-bold titulo">Pasos de preparación</h4>
          <p style="white-space: pre-line; line-height: 1.8; color: #332312;">
            ${escapeHtml(receta.steps || "No hay instrucciones disponibles.")}
          </p>
        </div>
      </div>
    `;

        // Evento de borrado si es el dueño
        const deleteBtn = document.getElementById("delete-recipe-btn");
        if (deleteBtn) {
            deleteBtn.addEventListener("click", async () => {
                if (!confirm("¿Estás segura de que quieres eliminar esta receta? No se podrá recuperar.")) {
                    return;
                }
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
        <div class="mensaje-error mb-3">${escapeHtml(err.message || "La receta solicitada no existe.")}</div>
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

    const navSearchForm = document.getElementById("nav-search-form");
    if (navSearchForm) {
        navSearchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const q = document.getElementById("nav-search-input").value.trim();
            window.location.href = q ? `index.html?q=${encodeURIComponent(q)}` : "index.html";
        });
    }

    loadCategoriesBar();
    loadRecipeDetail();
});