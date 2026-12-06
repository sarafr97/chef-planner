
// --- Estado de la página ---
let currentMonday = ""; // lunes de la semana visible, en formato "YYYY-MM-DD"
let currentPlan = null; // MealPlanResponse: { id, weekStart, entries: [...] }

function showAlert(message, type = "success") {
    const cssClass = type === "error" ? "mensaje-error" : "mensaje-exito";
    document.getElementById("alert-container").innerHTML =
        `<div class="text-center ${cssClass} mb-4" role="alert">${escapeHtml(message)}</div>`;
}

// --- Cargar y pintar la semana ---
async function loadWeek() {
    try {
        // El backend busca el plan de esa semana y, si no existe, lo crea vacío
        currentPlan = await apiRequest(`/meal-plans?weekStart=${currentMonday}`);
        currentMonday = currentPlan.weekStart;

        // Guardamos la semana en la URL para que al recargar no se pierda
        history.replaceState(null, "", `?week=${currentMonday}`);
        document.getElementById("shopping-list-link").href = `shopping-list.html?week=${currentMonday}`;

        renderWeekLabel();
        renderGrid();
        document.getElementById("planner-loading").classList.add("d-none");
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

function renderGrid() {
    const table = document.getElementById("planner-table");
    const today = toISODate(new Date());

    // Cabecera: una columna vacía (franjas) + una por día con su fecha
    const headerCells = DAYS.map((day, index) => {
        const date = addDays(currentMonday, index);
        const todayClass = date === today ? "dia-hoy" : "";
        return `<th class="text-center ${todayClass}">${day.label}<br><small class="fw-normal">${formatShortDate(date)}</small></th>`;
    }).join("");

    // Cuerpo: una fila por franja; en cada celda, las recetas de ese día y franja
    // (puede haber varias en el mismo hueco)
    const rows = MEAL_TYPES.map((meal) => {
        const cells = DAYS.map((day) => {
            const entriesHtml = currentPlan.entries
                .filter((entry) => entry.dayOfWeek === day.key && entry.mealType === meal.key)
                .map((entry) => `
                    <li class="d-flex justify-content-between align-items-start gap-1 mb-1">
                        <a href="recipe-detail.html?id=${entry.recipe.id}" class="text-decoration-none titulo small">
                            ${escapeHtml(entry.recipe.title)}
                        </a>
                        <button type="button" class="btn-quitar" data-entry-id="${entry.id}" title="Quitar del plan">
                            <img src="img/x.png" alt="Quitar">
                        </button>
                    </li>
                `).join("");

            return `<td><ul class="list-unstyled mb-0">${entriesHtml}</ul></td>`;
        }).join("");

        return `<tr><th class="text-nowrap">${meal.label}</th>${cells}</tr>`;
    }).join("");

    table.innerHTML = `
        <thead><tr><th></th>${headerCells}</tr></thead>
        <tbody>${rows}</tbody>
    `;
}

// --- Quitar una receta del plan ---
async function deleteEntry(entryId) {
    try {
        await apiRequest(`/meal-plan-entries/${entryId}`, { method: "DELETE" });
        // Como en my-recipes: quitamos la entrada del estado y repintamos,
        // sin volver a pedir la semana entera
        currentPlan.entries = currentPlan.entries.filter((entry) => entry.id !== entryId);
        renderGrid();
    } catch (err) {
        showAlert(err.message, "error");
    }
}

// --- Arranque ---
document.addEventListener("DOMContentLoaded", () => {
    // Página privada: los planes son de cada usuario
    if (!isAuthenticated()) {
        window.location.href = "login.html";
        return;
    }

    // Semana inicial: la de ?week= si viene en la URL; si no, la actual
    const weekParam = new URLSearchParams(window.location.search).get("week");
    currentMonday = getMondayISO(weekParam ? parseISODate(weekParam) : new Date());

    // Navegación entre semanas
    document.getElementById("prev-week-btn").addEventListener("click", () => {
        currentMonday = addDays(currentMonday, -7);
        loadWeek();
    });
    document.getElementById("next-week-btn").addEventListener("click", () => {
        currentMonday = addDays(currentMonday, 7);
        loadWeek();
    });
    document.getElementById("current-week-btn").addEventListener("click", () => {
        currentMonday = getMondayISO(new Date());
        loadWeek();
    });

    // Delegación de eventos: las celdas se crean de nuevo en cada renderGrid(),
    // así que escuchamos los clics en la tabla, que no cambia
    document.getElementById("planner-table").addEventListener("click", (e) => {
        const removeBtn = e.target.closest(".btn-quitar");
        if (removeBtn) deleteEntry(Number(removeBtn.dataset.entryId));
    });

    // El buscador de la barra lleva al catálogo
    document.getElementById("nav-search-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const q = document.getElementById("nav-search-input").value.trim();
        window.location.href = q ? `index.html?q=${encodeURIComponent(q)}` : "index.html";
    });

    loadWeek();
});
