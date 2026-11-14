package com.example.goodcooking.dtos.response.mealPlan;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;

@Schema(description = "Planificación semanal completa de menús")
public record MealPlanResponse(

        @Schema(description = "Identificador del plan semanal", example = "3")
        Long id,

        @Schema(description = "Fecha de inicio de la semana (siempre lunes)", example = "2026-11-02")
        LocalDate weekStart,

        @Schema(description = "Listado de comidas programadas para los 7 días")
        List<EntryResponse> entries

) {
}
