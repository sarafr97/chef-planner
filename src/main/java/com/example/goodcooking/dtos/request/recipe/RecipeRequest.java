package com.example.goodcooking.dtos.request.recipe;

import com.example.goodcooking.dtos.response.ingredient.RecipeIngredientResponse;
import com.example.goodcooking.model.enums.Difficulty;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

@Schema(description = "Datos para crear o editar una receta")
public record RecipeRequest(
        @Schema(description = "Título de la receta", example = "Tortilla de patatas")
        @NotBlank(message = "El título es obligatorio")
        @Size(max = 150, message = "El título no puede superar los 150 caracteres")
        String title,

        @Schema(description = "Descripción breve", example = "Receta clásica española con cebolla")
        @Size(max = 500, message = "La descripción no puede superar los 500 caracteres")
        String description,

        @Schema(description = "Instrucciones paso a paso", example = "1. Pelar patatas... 2. Freír a fuego lento...")
        @NotBlank(message = "Los pasos de preparación son obligatorios")
        String steps,

        @Schema(description = "Tiempo estimado en minutos", example = "35")
        @NotNull(message = "El tiempo de preparación es obligatorio")
        @Positive(message = "El tiempo de preparación debe ser mayor que cero")
        Integer preparationTime,

        @Schema(description = "Número de raciones", example = "4")
        @NotNull(message = "El número de raciones es obligatorio")
        @Positive(message = "Las raciones deben ser mayores que cero")
        Integer servings,

        @Schema(description = "Nivel de dificultad", example = "MEDIUM")
        @NotNull(message = "La dificultad es obligatoria")
        Difficulty difficulty,

        @Schema(description = "Identificador de la categoría asociada", example = "2")
        @NotNull(message = "La categoría es obligatoria")
        Long categoryId,

        @Schema(description = "Indica si se debe borrar la imagen existente al editar", example = "false")
        boolean removeImage,

        @Schema(description = "Listado de ingredientes necesarios con sus proporciones")
        @NotEmpty(message = "La receta debe incluir al menos un ingrediente")
        @Valid
        List<RecipeIngredientRequest> ingredients
) {
}
