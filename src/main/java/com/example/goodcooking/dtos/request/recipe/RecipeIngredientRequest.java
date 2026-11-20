package com.example.goodcooking.dtos.request.recipe;

import com.example.goodcooking.model.enums.Unit;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

@Schema(description = "Línea de ingrediente asociada a una receta")
public record RecipeIngredientRequest(
        @Schema(description = "Identificador del ingrediente base del catálogo", example = "5")
        @NotNull(message = "El ID del ingrediente es obligatorio")
        Long ingredientId,

        @Schema(description = "Cantidad requerida para la preparación", example = "500.00")
        @NotNull(message = "La cantidad es obligatoria")
        @Digits(integer = 8, fraction = 2, message = "La cantidad puede tener como máximo 2 decimales")
        @DecimalMin(value = "0.01", message = "La cantidad debe ser mayor que cero")
        BigDecimal quantity,

        @Schema(description = "Unidad de medida empleada", example = "G")
        @NotNull(message = "La unidad de medida es obligatoria")
        Unit unit
) {
}