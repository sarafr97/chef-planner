package com.example.goodcooking.dtos.response.ingredient;

import com.example.goodcooking.model.enums.Unit;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Información del ingrediente en el catálogo base")
public record IngredientResponse(
        @Schema(description = "Identificador único del ingrediente", example = "10")
        Long id,

        @Schema(description = "Nombre del ingrediente", example = "Aceite de oliva virgen extra")
        String name,

        @Schema(description = "Unidad habitual de uso", example = "ML")
        Unit defaultUnit
) {}
