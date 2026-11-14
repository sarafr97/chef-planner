package com.example.goodcooking.dtos.response.user;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Datos identificativos públicos del usuario")
public record UserDetailResponse(

        @Schema(description = "Identificador del usuario", example = "1")
        Long id,

        @Schema(description = "Nombre de pantalla del usuario", example = "Sara Fraile")
        String name
) {
}
