package com.example.goodcooking.dtos.response.user;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(description = "Respuesta de autenticación con token JWT y datos de sesión")
public record UserAuthResponse(
        @Schema(description = "Token JWT para las cabeceras de autorización", example = "eyJhbGciOiJIUzI1Ni...")
        String token,

        @Schema(description = "Datos del usuario que ha iniciado sesión")
        UserResponse user
) {
}
