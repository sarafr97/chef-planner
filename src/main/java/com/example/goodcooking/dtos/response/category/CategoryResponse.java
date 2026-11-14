package com.example.goodcooking.dtos.response.category;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Detalle resumido de categoría")
public record CategoryResponse(

        @Schema(description = "Identificador único", example = "1")
        Long id,

        @Schema(description = "Nombre de la categoría", example = "Plato Principal")
        String name
) {
}
