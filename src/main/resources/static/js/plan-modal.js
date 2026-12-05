// Modal "Añadir al planificador", compartido por index.html y recipe-detail.html.
// Necesita que antes se hayan cargado bootstrap, api.js, auth.js y planner-utils.js.
// Uso: openPlanModal(recipeId, recipeTitle)

let planModal = null;      // instancia del modal de Bootstrap
let planRecipeId = null;   // receta que se está añadiendo

// El HTML del modal se crea desde aquí para no repetirlo en cada página
function createPlanModal() {
    const mealOptions = MEAL_TYPES
        .map((meal) => `<option value="${meal.key}">${meal.label}</option>`)
        .join("");

    document.body.insertAdjacentHTML("beforeend", `
        <div class="modal fade" id="planModal" tabindex="-1" aria-labelledby="planModalLabel" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered">
                <form class="modal-content" id="plan-modal-form" novalidate>
                    <div class="modal-header">
                        <h5 class="modal-title titulo" id="planModalLabel">Añadir al planificador</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
                    </div>
                    <div class="modal-body">
                        <p class="fw-semibold mb-3" id="plan-modal-recipe"></p>
                        <div class="mb-3">
                            <label for="plan-date" class="form-label">Día</label>
                            <input type="date" class="form-control buscador" id="plan-date" required>
                        </div>
                        <div class="mb-3">
                            <label for="plan-meal" class="form-label">Comida del día</label>
                            <select class="form-select buscador" id="plan-meal" required>${mealOptions}</select>
                        </div>
                        <div id="plan-modal-alert"></div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn" data-bs-dismiss="modal">Cancelar</button>
                        <button type="submit" class="btn" id="plan-modal-submit">Añadir</button>
                    </div>
                </form>
            </div>
        </div>
    `);

    planModal = new bootstrap.Modal(document.getElementById("planModal"));
    document.getElementById("plan-modal-form").addEventListener("submit", submitPlanModal);
}

function openPlanModal(recipeId, recipeTitle) {
    planRecipeId = recipeId;
    document.getElementById("plan-modal-recipe").textContent = recipeTitle;
    document.getElementById("plan-date").value = toISODate(new Date()); // por defecto, hoy
    document.getElementById("plan-meal").value = "LUNCH";
    document.getElementById("plan-modal-alert").innerHTML = "";
    planModal.show();
}

async function submitPlanModal(e) {
    e.preventDefault();

    const dateValue = document.getElementById("plan-date").value;
    if (!dateValue) {
        document.getElementById("plan-modal-alert").innerHTML =
            `<div class="mensaje-error">Elige un día.</div>`;
        return;
    }

    // De la fecha elegida sacamos lo que pide el backend:
    // el lunes de esa semana (weekStart) y el día (dayOfWeek)
    const date = parseISODate(dateValue);
    const weekStart = getMondayISO(date);
    const dayOfWeek = DAY_KEYS_BY_JS_INDEX[date.getDay()];
    const mealType = document.getElementById("plan-meal").value;

    const submitBtn = document.getElementById("plan-modal-submit");
    submitBtn.disabled = true;

    try {
        // 1) Plan de esa semana (el backend lo crea si no existe) para conocer su id
        const plan = await apiRequest(`/meal-plans?weekStart=${weekStart}`);

        // 2) Añadimos la receta al hueco: EntryRequest { recipeId, dayOfWeek, mealType }
        await apiRequest(`/meal-plans/${plan.id}/entries`, {
            method: "POST",
            body: JSON.stringify({ recipeId: planRecipeId, dayOfWeek, mealType }),
        });

        planModal.hide();
        showPlanAddedMessage(date, mealType, weekStart);
    } catch (err) {
        document.getElementById("plan-modal-alert").innerHTML =
            `<div class="mensaje-error">${escapeHtml(err.message)}</div>`;
    } finally {
        submitBtn.disabled = false;
    }
}

// Aviso en la página con enlace a la semana donde se ha añadido
function showPlanAddedMessage(date, mealType, weekStart) {
    const dayLabel = DAYS.find((day) => day.key === DAY_KEYS_BY_JS_INDEX[date.getDay()]).label;
    const mealLabel = MEAL_TYPES.find((meal) => meal.key === mealType).label;
    const dateText = formatShortDate(toISODate(date));

    document.getElementById("alert-container").innerHTML = `
        <div class="text-center mensaje-exito mb-4" role="alert">
            Receta añadida al planificador: ${dayLabel} ${dateText}, ${mealLabel.toLowerCase()}.
            <a href="meal-planner.html?week=${weekStart}" class="titulo">Ver planificador</a>
        </div>
    `;
}

document.addEventListener("DOMContentLoaded", () => {
    // Solo hace falta el modal si hay sesión: sin ella no se muestran los botones "+"
    if (isAuthenticated()) createPlanModal();
});
