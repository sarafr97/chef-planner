package com.example.goodcooking.dtos.response.ingredient;

import com.example.goodcooking.model.enums.Unit;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;

@Schema(description = "Ingrediente desglosado con cantidad para una receta concreta")
public record RecipeIngredientResponse(

        @Schema(description = "Identificador del ingrediente base", example = "5")
        Long ingredientId,

        @Schema(description = "Nombre del ingrediente", example = "Patatas")
        String name,

        @Schema(description = "Cantidad exacta necesaria", example = "500.00")
        BigDecimal quantity,

        @Schema(description = "Unidad de medida", example = "G")
        Unit unit
) {
}
