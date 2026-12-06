package com.example.goodcooking.dtos.response.recipe;

import com.example.goodcooking.dtos.response.category.CategoryResponse;
import com.example.goodcooking.model.enums.Difficulty;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Ficha resumida de receta para catálogos y listados")
public record RecipeSummaryResponse(

        @Schema(description = "Identificador de la receta", example = "4")
        Long id,

        @Schema(description = "Título de la receta", example = "Tortilla de patatas")
        String title,

        @Schema(description = "Descripción corta", example = "Receta clásica española")
        String description,

        @Schema(description = "Tiempo de preparación en minutos", example = "35")
        Integer preparationTime,

        @Schema(description = "Dificultad", example = "MEDIUM")
        Difficulty difficulty,

        @Schema(description = "Categoría a la que pertenece")
        CategoryResponse category,

        @Schema(description = "Nombre completo del autor", example = "Sara Fraile")
        String authorName,

        @Schema(description = "Indica si tiene foto para mostrar placeholder o imagen real", example = "false")
        boolean hasImage
) {
}
