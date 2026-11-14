package com.example.goodcooking.dtos.response.user;

import com.example.goodcooking.model.enums.Role;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Información del perfil de usuario autenticado")
public record UserResponse(

        @Schema(description = "Identificador único", example = "1")
        Long id,

        @Schema(description = "Nombre del usuario", example = "Sara Fraile")
        String name,

        @Schema(description = "Correo electrónico", example = "sara@example.com")
        String email,

        @Schema(description = "Rol del usuario en la plataforma", example = "USER")
        Role role
) {
}
