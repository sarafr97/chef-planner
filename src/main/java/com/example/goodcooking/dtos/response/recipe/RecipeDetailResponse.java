package com.example.goodcooking.dtos.response.recipe;

import com.example.goodcooking.dtos.response.category.CategoryResponse;
import com.example.goodcooking.dtos.response.ingredient.RecipeIngredientResponse;
import com.example.goodcooking.dtos.response.user.UserDetailResponse;
import com.example.goodcooking.model.enums.Difficulty;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(description = "Ficha detallada de la receta")
public record RecipeDetailResponse(
        @Schema(description = "Identificador único de la receta", example = "4")
        Long id,

        @Schema(description = "Título de la receta", example = "Tortilla de patatas")
        String title,

        @Schema(description = "Descripción breve", example = "Receta clásica española con cebolla")
        String description,

        @Schema(description = "Pasos completos de preparación", example = "1. Pelar patatas... 2. Batir huevos...")
        String steps,

        @Schema(description = "Tiempo estimado de preparación en minutos", example = "35")
        Integer preparationTime,

        @Schema(description = "Raciones", example = "4")
        Integer servings,

        @Schema(description = "Dificultad", example = "MEDIUM")
        Difficulty difficulty,

        @Schema(description = "Indica si la receta dispone de imagen asociada descargable", example = "true")
        boolean hasImage,

        @Schema(description = "Categoría asignada")
        CategoryResponse category,

        @Schema(description = "Autor que publicó la receta")
        UserDetailResponse author,

        @Schema(description = "Listado completo de ingredientes y cantidades")
        List<RecipeIngredientResponse> ingredients
) {
}
