package com.example.goodcooking.dtos.response.mealPlan;

import com.example.goodcooking.model.enums.DayOfWeek;
import com.example.goodcooking.model.enums.MealType;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Hueco ocupado en el calendario semanal")
public record EntryResponse(

        @Schema(description = "Identificador de la entrada planificada", example = "25")
        Long id,

        @Schema(description = "Día programado", example = "TUESDAY")
        DayOfWeek dayOfWeek,

        @Schema(description = "Franja horaria", example = "DINNER")
        MealType mealType,

        @Schema(description = "Receta asignada al hueco")
        RecipeSummary recipe

) {
    @Schema(description = "Resumen de la receta asignada")
    public record RecipeSummary(
            @Schema(description = "Identificador de la receta", example = "4")
            Long id,

            @Schema(description = "Título de la receta", example = "Tortilla de patatas")
            String title
    ) {}
}
