package com.example.goodcooking.dtos.request.mealPlan;

import com.example.goodcooking.model.enums.DayOfWeek;
import com.example.goodcooking.model.enums.MealType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

@Schema(description = "Datos para asignar una receta a una celda del planificador semanal")
public record EntryRequest(
        @Schema(description = "Identificador de la receta a planificar", example = "4")
        @NotNull(message = "El ID de la receta es obligatorio")
        Long recipeId,

        @Schema(description = "Día de la semana", example = "MONDAY")
        @NotNull(message = "El día de la semana es obligatorio")
        DayOfWeek dayOfWeek,

        @Schema(description = "Momento del día", example = "LUNCH")
        @NotNull(message = "El tipo de comida es obligatorio")
        MealType mealType
) {
}
