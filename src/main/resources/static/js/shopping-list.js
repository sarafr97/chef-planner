// Lista de la compra de una semana. El backend la calcula a partir de las recetas
// planificadas (GET /meal-plans/{id}/shopping-list); el estado "comprado" de cada
// artículo solo se guarda en este navegador (localStorage).
// Las funciones de fechas vienen de planner-utils.js.

// --- Estado de la página ---
let currentMonday = ""; // lunes de la semana visible, "YYYY-MM-DD"
let mealPlanId = null;  // id del plan de esa semana (lo da GET /meal-plans)
let items = [];         // un elemento por ingrediente: { ingredientId, ingredientName, amounts: ["1 pizca", ...] }
let boughtKeys = [];    // claves de los artículos marcados como comprados

function showAlert(message, type = "success") {
    const cssClass = type === "error" ? "mensaje-error" : "mensaje-exito";
    document.getElementById("alert-container").innerHTML =
        `<div class="text-center ${cssClass} mb-4" role="alert">${escapeHtml(message)}</div>`;
}

// --- Artículos comprados (localStorage) ---
// Cada artículo es un ingrediente, así que su clave es el id del ingrediente
function itemKey(item) {
    return String(item.ingredientId);
}

// El backend devuelve una línea por ingrediente y unidad, porque gramos y cucharadas
// no se pueden sumar. Aquí se juntan las de un mismo ingrediente en un solo artículo:
// "Sal: 1 pizca + 1 cucharada"
function groupByIngredient(lines) {
    const groups = new Map();
    lines.forEach((line) => {
        if (!groups.has(line.ingredientId)) {
            groups.set(line.ingredientId, {
                ingredientId: line.ingredientId,
                ingredientName: line.ingredientName,
                amounts: [],
            });
        }
        groups.get(line.ingredientId).amounts.push(formatAmount(line.totalQuantity, line.unit));
    });
    return [...groups.values()];
}

// Una entrada de localStorage por plan semanal: cada semana tiene sus marcas
function storageKey() {
    return `gc_shopping_${mealPlanId}`;
}

function loadBoughtKeys() {
    boughtKeys = JSON.parse(localStorage.getItem(storageKey())) || [];
}

function saveBoughtKeys() {
    localStorage.setItem(storageKey(), JSON.stringify(boughtKeys));
}

// --- Cargar la semana ---
async function loadShoppingList() {
    try {
        // 1) Plan de la semana: lo necesitamos para conocer su id
        const plan = await apiRequest(`/meal-plans?weekStart=${currentMonday}`);
        mealPlanId = plan.id;
        currentMonday = plan.weekStart;

        // Guardamos la semana en la URL y la usamos en el enlace de vuelta
        history.replaceState(null, "", `?week=${currentMonday}`);
        document.getElementById("planner-link").href = `meal-planner.html?week=${currentMonday}`;
        renderWeekLabel();

        // 2) Lista calculada por el backend
        const shoppingList = await apiRequest(`/meal-plans/${mealPlanId}/shopping-list`);
        // Orden alfabético para que sea fácil de recorrer en el supermercado
        items = groupByIngredient(shoppingList.items)
            .sort((a, b) => a.ingredientName.localeCompare(b.ingredientName, "es"));

        loadBoughtKeys();
        renderList();
    } catch (err) {
        showAlert(err.message, "error");
    }
}

function renderWeekLabel() {
    const sunday = addDays(currentMonday, 6);
    const year = parseISODate(sunday).getFullYear();
    document.getElementById("week-label").textContent =
        `Semana del ${formatShortDate(currentMonday)} al ${formatShortDate(sunday)} de ${year}`;
}

function renderList() {
    const list = document.getElementById("shopping-list");
    const toolbar = document.getElementById("list-toolbar");

    if (items.length === 0) {
        toolbar.classList.add("d-none");
        list.innerHTML = `
            <li class="text-center text-muted mt-4 list-unstyled">
                No hay recetas planificadas esta semana.
                <a href="meal-planner.html?week=${currentMonday}" class="titulo">Ir al planificador</a>
            </li>
        `;
        return;
    }

    toolbar.classList.remove("d-none");

    list.innerHTML = items.map((item) => {
        const key = itemKey(item);
        const bought = boughtKeys.includes(key);
        return `
            <li class="list-group-item d-flex align-items-center gap-3 ${bought ? "comprado" : ""}">
                <input class="form-check-input m-0" type="checkbox" id="item-${key}" data-key="${key}" ${bought ? "checked" : ""}>
                <label class="form-check-label flex-grow-1" for="item-${key}">${escapeHtml(item.ingredientName)}</label>
                <span class="fw-semibold text-end">${item.amounts.join(" + ")}</span>
            </li>
        `;
    }).join("");

    renderCounter();
}

function renderCounter() {
    document.getElementById("bought-counter").textContent =
        `${boughtKeys.length} de ${items.length} comprados`;
}

// --- Arranque ---
document.addEventListener("DOMContentLoaded", () => {
    // Página privada: la lista sale del plan de cada usuario
    if (!isAuthenticated()) {
        window.location.href = "login.html";
        return;
    }

    // Semana inicial: la de ?week= (viene del botón del planificador) o la actual
    const weekParam = new URLSearchParams(window.location.search).get("week");
    currentMonday = getMondayISO(weekParam ? parseISODate(weekParam) : new Date());

    document.getElementById("prev-week-btn").addEventListener("click", () => {
        currentMonday = addDays(currentMonday, -7);
        loadShoppingList();
    });
    document.getElementById("next-week-btn").addEventListener("click", () => {
        currentMonday = addDays(currentMonday, 7);
        loadShoppingList();
    });
    document.getElementById("current-week-btn").addEventListener("click", () => {
        currentMonday = getMondayISO(new Date());
        loadShoppingList();
    });

    // Marcar / desmarcar un artículo. Delegación de eventos: las casillas se
    // vuelven a crear en cada renderList()
    document.getElementById("shopping-list").addEventListener("change", (e) => {
        const checkbox = e.target.closest("input[type=checkbox]");
        if (!checkbox) return;

        const key = checkbox.dataset.key;
        if (checkbox.checked) {
            boughtKeys.push(key);
        } else {
            boughtKeys = boughtKeys.filter((k) => k !== key);
        }
        saveBoughtKeys();
        checkbox.closest("li").classList.toggle("comprado", checkbox.checked);
        renderCounter();
    });

    document.getElementById("uncheck-all-btn").addEventListener("click", () => {
        boughtKeys = [];
        saveBoughtKeys();
        renderList();
    });

    document.getElementById("nav-search-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const q = document.getElementById("nav-search-input").value.trim();
        window.location.href = q ? `index.html?q=${encodeURIComponent(q)}` : "index.html";
    });

    loadShoppingList();
});
