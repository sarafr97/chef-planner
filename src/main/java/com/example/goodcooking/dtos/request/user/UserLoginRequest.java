package com.example.goodcooking.dtos.request.user;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Credenciales para iniciar sesión")
public record UserLoginRequest(
        @Schema(description = "Correo electrónico registrado", example = "sara@example.com")
        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El formato de email no es válido")
        String email,

        @Schema(description = "Contraseña de la cuenta", example = "MiPassword123!")
        @NotBlank(message = "La contraseña es obligatoria")
        String password
) {
}
