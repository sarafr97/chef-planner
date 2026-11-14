package com.example.goodcooking.dtos.request.user;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "Datos para el registro de una nueva cuenta")
public record UserRegisterRequest (
        @Schema(description = "Nombre completo del usuario", example = "Sara Fraile")
        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 100, message = "El nombre no puede superar los 100 caracteres")
        String name,


        @Schema(description = "Correo electrónico único", example = "sara@example.com")
        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El formato de email no es válido")
        @Size(max = 150, message = "El email no puede superar los 150 caracteres")String email,

        @Schema(description = "Contraseña de acceso (mínimo 8 caracteres)", example = "MiPassword123!")
        @NotBlank(message = "La contraseña es obligatoria")
        @Size(min = 8, message = "La contraseña debe tener al menos 8 caracteres")
        String password

) {}
