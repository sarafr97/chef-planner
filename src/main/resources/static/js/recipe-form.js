let editingRecipeId = null;

const UNIT_OPTIONS = [
    { value: "UNIT", label: "Unidades (ud)" },
    { value: "G", label: "Gramos (g)" },
    { value: "KG", label: "Kilogramos (kg)" },
    { value: "ML", label: "Mililitros (ml)" },
    { value: "L", label: "Litros (l)" },
    { value: "TBSP", label: "Cucharadas" },
    { value: "TSP", label: "Cucharaditas" },
    { value: "PINCH", label: "Pizca" },
];

function showFormAlert(message, type = "error") {
    const alertContainer = document.getElementById("alert-container");
    if (!alertContainer) return;
    const cssClass = type === "error" ? "mensaje-error" : "mensaje-exito";
    alertContainer.innerHTML = `<div class="text-center ${cssClass} mb-4" role="alert">${escapeHtml(message)}</div>`;
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Crea o clona una fila de ingrediente y actualiza los botones de borrar
function addIngredientRow(name = "", quantity = "", unit = "") {
    const contenedor = document.getElementById("contenedor-ingredientes");
    const nuevaFila = document.createElement("div");
    nuevaFila.className = "row g-2 mb-2 fila-ingrediente";

    const optionsHtml = UNIT_OPTIONS.map(
        (opt) =>
            `<option value="${opt.value}" ${opt.value === unit ? "selected" : ""}>${opt.label}</option>`
    ).join("");

    nuevaFila.innerHTML = `
    <div class="col-md-5">
      <input type="text" class="form-control buscador ing-name" placeholder="Ej: Harina de trigo" required value="${escapeHtml(name)}">
    </div>
    <div class="col-md-3">
      <input type="number" step="any" min="0.01" class="form-control buscador ing-quantity" placeholder="Ej: 200" required value="${escapeHtml(String(quantity))}">
    </div>
    <div class="col-md-3">
      <select class="form-select buscador ing-unit" required>
        <option value="" ${!unit ? "selected" : ""} disabled>Unidad...</option>
        ${optionsHtml}
      </select>
    </div>
    <div class="col-md-1 d-flex align-items-center">
      <button type="button" class="btn btn-sm w-100 btn-eliminar fw-bold" style="border: none; background: transparent;">
        <img src="img/x.png" alt="eliminar" style="width: 24px; height: 24px;">
      </button>
    </div>
  `;
    contenedor.appendChild(nuevaFila);
    updateRemoveButtonsState();
}

function updateRemoveButtonsState() {
    const rows = document.querySelectorAll("#contenedor-ingredientes .fila-ingrediente");
    rows.forEach((row) => {
        const btn = row.querySelector(".btn-eliminar");
        if (btn) {
            btn.disabled = rows.length === 1;
        }
    });
}

// Carga las categorías tanto en la barra superior como en el <select> del formulario
async function loadCategories() {
    const nav = document.getElementById("categories-nav");
    const select = document.getElementById("categoryId");

    try {
        const categories = await apiRequest("/categories");
        categories.forEach((cat) => {
            if (nav) {
                const link = document.createElement("a");
                link.href = `index.html?categoryId=${cat.id}`;
                link.className = "cat-link";
                link.textContent = cat.name;
                nav.appendChild(link);
            }

            if (select) {
                const option = document.createElement("option");
                option.value = cat.id;
                option.textContent = cat.name;
                select.appendChild(option);
            }
        });
    } catch (err) {
        showFormAlert("Error cargando las categorías: " + err.message);
    }
}

// Si venimos con ?id=..., rellenamos el formulario con la receta existente
async function loadRecipeForEdit(id) {
    try {
        const receta = await apiRequest(`/recipes/${id}`);

        // Comprobamos que el usuario logueado es el propietario o ADMIN
        const currentUser = getCurrentUser();
        if (currentUser && receta.authorId !== currentUser.id && currentUser.role !== "ADMIN") {
            sessionStorage.setItem("gc_flash_success", "No tienes permiso para editar esta receta.");
            window.location.href = "my-recipes.html";
            return;
        }

        document.title = `Editar: ${receta.title} - Good cooking`;
        document.getElementById("form-page-title").textContent = "Editar receta";
        document.getElementById("title").value = receta.title || "";
        document.getElementById("categoryId").value = receta.category?.id || receta.categoryId || "";
        document.getElementById("preparationTime").value = receta.preparationTime || "";
        document.getElementById("servings").value = receta.servings || 2;
        document.getElementById("difficulty").value = receta.difficulty || "MEDIUM";
        document.getElementById("description").value = receta.description || "";
        document.getElementById("steps").value = receta.steps || "";

        document.getElementById("image-label").textContent = "Cambiar imagen (opcional)";
        document.getElementById("image-help").classList.remove("d-none");

        const actions = document.getElementById("form-actions");
        actions.innerHTML = `
      <button type="submit" id="submit-btn" class="btn py-2 px-5 mt-3 fw-bold">Guardar cambios</button>
      <a href="my-recipes.html" class="btn btn-secondary py-2 px-4 mt-3 ms-2">Cancelar</a>
    `;

        // Rellenamos las filas de ingredientes
        const contenedor = document.getElementById("contenedor-ingredientes");
        contenedor.innerHTML = "";

        if (receta.ingredients && receta.ingredients.length > 0) {
            receta.ingredients.forEach((ing) => {
                addIngredientRow(
                    ing.ingredientName || ing.name || "",
                    ing.quantity || "",
                    ing.unit || ""
                );
            });
        } else {
            addIngredientRow();
        }
    } catch (err) {
        showFormAlert(err.message || "La receta no existe o no tienes permiso para editarla.");
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    // Protección de ruta privada
    if (!isAuthenticated()) {
        window.location.href = "login.html";
        return;
    }

    const navSearchForm = document.getElementById("nav-search-form");
    if (navSearchForm) {
        navSearchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const q = document.getElementById("nav-search-input").value.trim();
            window.location.href = q ? `index.html?q=${encodeURIComponent(q)}` : "index.html";
        });
    }

    // Botón añadir fila de ingrediente
    document.getElementById("btn-add-ingrediente").addEventListener("click", () => {
        addIngredientRow();
    });

    // Delegación para eliminar fila de ingrediente
    document.getElementById("contenedor-ingredientes").addEventListener("click", (e) => {
        const btn = e.target.closest(".btn-eliminar");
        if (!btn || btn.disabled) return;
        btn.closest(".fila-ingrediente").remove();
        updateRemoveButtonsState();
    });

    await loadCategories();

    const params = new URLSearchParams(window.location.search);
    editingRecipeId = params.get("id");
    if (editingRecipeId) {
        await loadRecipeForEdit(editingRecipeId);
    }

    // Envío del formulario (POST para crear / PUT para editar)
    document.getElementById("recipe-form").addEventListener("submit", async (e) => {
        e.preventDefault();

        const title = document.getElementById("title").value.trim();
        const categoryId = Number(document.getElementById("categoryId").value);
        const preparationTime = Number(document.getElementById("preparationTime").value);
        const servings = Number(document.getElementById("servings").value);
        const difficulty = document.getElementById("difficulty").value;
        const description = document.getElementById("description").value.trim();
        const steps = document.getElementById("steps").value.trim();

        // Recogemos los ingredientes dinámicos
        const ingredients = [];
        document.querySelectorAll("#contenedor-ingredientes .fila-ingrediente").forEach((row) => {
            const ingredientName = row.querySelector(".ing-name").value.trim();
            const quantity = Number(row.querySelector(".ing-quantity").value);
            const unit = row.querySelector(".ing-unit").value.trim();

            if (ingredientName && quantity > 0 && unit) {
                ingredients.push({
                    ingredientName,
                    quantity,
                    unit,
                });
            }
        });

        if (!title || !categoryId || preparationTime <= 0 || !description || !steps || ingredients.length === 0) {
            showFormAlert("Por favor, rellena todos los campos obligatorios y añade al menos un ingrediente.");
            return;
        }

        const recipePayload = {
            title,
            description,
            steps,
            preparationTime,
            servings,
            difficulty,
            categoryId,
            ingredients,
        };

        // Construimos el FormData multipart (@RequestPart("recipe") + @RequestPart("image"))
        const formData = new FormData();
        formData.append(
            "recipe",
            new Blob([JSON.stringify(recipePayload)], { type: "application/json" })
        );

        const imageInput = document.getElementById("imageFile");
        if (imageInput && imageInput.files && imageInput.files.length > 0) {
            formData.append("image", imageInput.files[0]);
        }

        const submitBtn = document.getElementById("submit-btn");
        if (submitBtn) submitBtn.disabled = true;

        try {
            const endpoint = editingRecipeId ? `/recipes/${editingRecipeId}` : "/recipes";
            const method = editingRecipeId ? "PUT" : "POST";

            const savedRecipe = await apiRequest(endpoint, {
                method,
                body: formData,
            });

            sessionStorage.setItem(
                "gc_flash_success",
                editingRecipeId ? "¡Receta actualizada con éxito!" : "¡Receta publicada con éxito!"
            );
            window.location.href = `recipe-detail.html?id=${savedRecipe.id}`;
        } catch (err) {
            showFormAlert(err.message || "Error al guardar la receta.");
            if (submitBtn) submitBtn.disabled = false;
        }
    });
});