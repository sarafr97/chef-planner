// Utilidades compartidas por el planificador (meal-planner.js) y el modal
// "Añadir al planificador" (plan-modal.js).

// Días y franjas en el orden en que se muestran. "key" es el valor exacto de los
// enums del backend (DayOfWeek y MealType); "label" es lo que ve el usuario.
const DAYS = [
    { key: "MONDAY", label: "Lunes" },
    { key: "TUESDAY", label: "Martes" },
    { key: "WEDNESDAY", label: "Miércoles" },
    { key: "THURSDAY", label: "Jueves" },
    { key: "FRIDAY", label: "Viernes" },
    { key: "SATURDAY", label: "Sábado" },
    { key: "SUNDAY", label: "Domingo" },
];

const MEAL_TYPES = [
    { key: "BREAKFAST", label: "Desayuno" },
    { key: "LUNCH", label: "Comida" },
    { key: "SNACK", label: "Merienda" },
    { key: "DINNER", label: "Cena" },
];


// Valores del enum DayOfWeek del backend, en el orden de getDay() de JS (0 = domingo)
const DAY_KEYS_BY_JS_INDEX = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

// Date → "YYYY-MM-DD"
function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

// "YYYY-MM-DD" → Date. "T00:00:00" hace que JS la lea como hora local y no como UTC
function parseISODate(isoDate) {
    return new Date(`${isoDate}T00:00:00`);
}

function addDays(isoDate, days) {
    const date = parseISODate(isoDate);
    date.setDate(date.getDate() + days);
    return toISODate(date);
}

// Lunes de la semana de una fecha. getDay() devuelve 0 para domingo, por eso el caso especial
function getMondayISO(date) {
    const monday = new Date(date);
    const diff = date.getDay() === 0 ? -6 : 1 - date.getDay();
    monday.setDate(date.getDate() + diff);
    return toISODate(monday);
}

// "2026-12-07" → "7 dic"
function formatShortDate(isoDate) {
    return parseISODate(isoDate).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
}
