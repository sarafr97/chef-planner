let editingRecipeId = null;

// Ingredientes que ya existen en la BD: nombre en minúsculas → unidad por defecto.
// Sirve para sugerirlos al escribir y para proponer su unidad.
let knownIngredients = new Map();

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

// --- Errores de validación bajo cada campo ---
// Campos que llevan su propio mensaje de error debajo
const FIELD_IDS = ["title", "categoryId", "preparationTime", "servings", "difficulty", "description", "steps"];

// Crea bajo cada campo (y bajo los ingredientes) un hueco para su mensaje. Está siempre,
// aunque vacío, con una altura fija (CSS .mensaje-campo): así el formulario no se mueve
// cuando aparece un mensaje
function createErrorSlots() {
    FIELD_IDS.forEach((id) => {
        document.getElementById(id)
            .insertAdjacentHTML("afterend", `<div class="mensaje-campo" id="error-${id}"></div>`);
    });
    document.getElementById("contenedor-ingredientes")
        .insertAdjacentHTML("afterend", `<div class="mensaje-campo" id="error-ingredients"></div>`);
}

// Muestra el mensaje bajo el campo y lo marca (borde con la clase is-invalid de Bootstrap)
function setFieldError(id, message) {
    document.getElementById(`error-${id}`).textContent = message;
    const field = document.getElementById(id);
    if (field) field.classList.add("is-invalid");
}

function clearFieldErrors() {
    document.querySelectorAll("#recipe-form .mensaje-campo").forEach((el) => (el.textContent = ""));
    document.querySelectorAll("#recipe-form .is-invalid").forEach((el) => el.classList.remove("is-invalid"));
}

// Al corregir un campo marcado, se le quita el error sin esperar a volver a enviar
function clearErrorOnEdit(e) {
    const field = e.target;
    if (!field.classList.contains("is-invalid")) return;
    field.classList.remove("is-invalid");

    if (FIELD_IDS.includes(field.id)) {
        document.getElementById(`error-${field.id}`).textContent = "";
    } else if (!document.querySelector("#contenedor-ingredientes .is-invalid")) {
        // Era un ingrediente y ya no queda ninguno marcado
        document.getElementById("error-ingredients").textContent = "";
    }
}

// Rellena el <datalist> con los ingredientes del catálogo (GET /api/ingredients).
// El navegador los sugiere al escribir en cualquier input que tenga list="ingredients-list"
async function loadIngredientSuggestions() {
    try {
        const ingredients = await apiRequest("/ingredients");
        const datalist = document.getElementById("ingredients-list");
        datalist.innerHTML = ingredients
            .map((ing) => `<option value="${escapeHtml(ing.name)}"></option>`)
            .join("");
        ingredients.forEach((ing) => knownIngredients.set(ing.name.toLowerCase(), ing.defaultUnit));
    } catch (err) {
        // Sin sugerencias el formulario sigue funcionando: solo se avisa en consola
        console.error("Error cargando ingredientes:", err);
    }
}

// Las sugerencias solo se conectan al input (atributo list) cuando hay al menos
// MIN_CHARS_SUGGESTIONS letras escritas; así no aparece la lista entera al pinchar
const MIN_CHARS_SUGGESTIONS = 2;

function toggleSuggestions(input) {
    if (input.value.trim().length >= MIN_CHARS_SUGGESTIONS) {
        input.setAttribute("list", "ingredients-list");
    } else {
        input.removeAttribute("list");
    }
}

// Si el nombre escrito es un ingrediente conocido y la fila aún no tiene unidad,
// se propone su unidad por defecto
function suggestUnit(row) {
    const name = row.querySelector(".ing-name").value.trim().toLowerCase();
    const unitSelect = row.querySelector(".ing-unit");
    const defaultUnit = knownIngredients.get(name);
    if (defaultUnit && !unitSelect.value) unitSelect.value = defaultUnit;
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
      <input type="text" class="form-control buscador ing-name" autocomplete="off" placeholder="Ej: Harina de trigo" required value="${escapeHtml(name)}">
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

        // Comprobamos que el usuario logueado es el autor (author.id) o ADMIN.
        // Es solo para la interfaz: el backend lo vuelve a comprobar y respondería 403.
        if (receta.author.id !== getCurrentUser().id && !isAdmin()) {
            sessionStorage.setItem("gc_flash_error", "No tienes permiso para editar esta receta.");
            window.location.href = "my-recipes.html";
            return;
        }

        document.title = `Editar: ${receta.title} - Chef Planner`;
        document.getElementById("form-page-title").textContent = "Editar receta";
        document.getElementById("title").value = receta.title;
        document.getElementById("categoryId").value = receta.category.id;
        document.getElementById("preparationTime").value = receta.preparationTime;
        document.getElementById("servings").value = receta.servings;
        // difficulty y description son opcionales en el backend: pueden llegar null
        document.getElementById("difficulty").value = receta.difficulty || "MEDIUM";
        document.getElementById("description").value = receta.description || "";
        document.getElementById("steps").value = receta.steps;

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

        // RecipeIngredientResponse: { ingredientId, name, quantity, unit }
        receta.ingredients.forEach((ing) => addIngredientRow(ing.name, ing.quantity, ing.unit));

        document.getElementById("recipe-form").classList.remove("d-none");
    } catch (err) {
        showFormAlert(err.message);
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    // Protección de ruta privada
    if (!isAuthenticated()) {
        window.location.href = "login.html";
        return;
    }

    createErrorSlots();
    document.getElementById("recipe-form").addEventListener("input", clearErrorOnEdit);
    document.getElementById("recipe-form").addEventListener("change", clearErrorOnEdit);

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

    // Al elegir o escribir un nombre, proponer su unidad (evento "change": al salir del campo o elegir una sugerencia)
    document.getElementById("contenedor-ingredientes").addEventListener("change", (e) => {
        if (e.target.classList.contains("ing-name")) suggestUnit(e.target.closest(".fila-ingrediente"));
    });

    // Mostrar u ocultar las sugerencias según lo escrito (evento "input": en cada pulsación)
    document.getElementById("contenedor-ingredientes").addEventListener("input", (e) => {
        if (e.target.classList.contains("ing-name")) toggleSuggestions(e.target);
    });

    loadIngredientSuggestions();
    const params = new URLSearchParams(window.location.search);
    editingRecipeId = params.get("id");

    // Al editar, el formulario se oculta hasta comprobar que la receta es tuya:
    // así no se ve un instante antes de redirigir si no tienes permiso
    const recipeForm = document.getElementById("recipe-form");
    if (editingRecipeId) recipeForm.classList.add("d-none");

    await loadCategories();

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
        clearFieldErrors();

        const ingredients = [];
        let incompleteRows = 0; // filas con algo escrito pero sin completar
        document.querySelectorAll("#contenedor-ingredientes .fila-ingrediente").forEach((row) => {
            const nameInput = row.querySelector(".ing-name");
            const quantityInput = row.querySelector(".ing-quantity");
            const unitSelect = row.querySelector(".ing-unit");

            const ingredientName = nameInput.value.trim();
            const quantity = Number(quantityInput.value);
            const unit = unitSelect.value;

            // Fila a medias: se marca en rojo cada parte que falta
            const isEmpty = !ingredientName && !quantityInput.value && !unit;
            if (!isEmpty && !(ingredientName && quantity > 0 && unit)) {
                incompleteRows++;
                if (!ingredientName) nameInput.classList.add("is-invalid");
                if (!(quantity > 0)) quantityInput.classList.add("is-invalid");
                if (!unit) unitSelect.classList.add("is-invalid");
            }

            if (ingredientName && quantity > 0 && unit) {
                ingredients.push({
                    ingredientName,
                    quantity,
                    unit,
                });
            }
        });

        // Validación propia (el formulario lleva novalidate): cada error, bajo su campo
        if (!title) setFieldError("title", "Escribe el nombre de la receta.");
        if (!categoryId) setFieldError("categoryId", "Elige una categoría.");
        if (!(preparationTime > 0)) setFieldError("preparationTime", "Indica los minutos.");
        if (!(servings > 0)) setFieldError("servings", "Indica las raciones.");
        if (!difficulty) setFieldError("difficulty", "Elige una dificultad.");
        if (!description) setFieldError("description", "Escribe una breve descripción.");
        if (!steps) setFieldError("steps", "Escribe los pasos de preparación.");

        if (incompleteRows > 0) {
            setFieldError("ingredients", "Completa lo marcado en rojo (nombre, cantidad y unidad) o elimina la fila.");
        } else if (ingredients.length === 0) {
            setFieldError("ingredients", "Añade al menos un ingrediente con nombre, cantidad y unidad.");
        }

        // Si hay errores, se lleva al usuario al primero y no se envía nada
        const firstError = document.querySelector("#recipe-form .is-invalid")
            || document.querySelector("#recipe-form .mensaje-campo:not(:empty)");
        if (firstError) {
            firstError.scrollIntoView({ behavior: "smooth", block: "center" });
            if (firstError.focus) firstError.focus({ preventScroll: true });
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
        if (imageInput.files.length > 0) {
            formData.append("image", imageInput.files[0]);
        }

        const submitBtn = document.getElementById("submit-btn");
        submitBtn.disabled = true;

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
            showFormAlert(err.message);
            submitBtn.disabled = false;
        }
    });
});