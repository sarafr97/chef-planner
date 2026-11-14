package com.example.goodcooking.dtos.request.ingredient;

import com.example.goodcooking.model.enums.Unit;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "Datos para dar de alta o modificar un ingrediente base")
public record IngredientRequest(
        @Schema(description = "Nombre del ingrediente", example = "Harina de trigo")
        @NotBlank(message = "El nombre del ingrediente es obligatorio")
        @Size(max = 100, message = "El nombre no puede superar los 100 caracteres")
        String name,

        @Schema(description = "Unidad de medida habitual por defecto", example = "G")
        @NotNull(message = "La unidad por defecto es obligatoria")
        Unit defaultUnit
) {
}
