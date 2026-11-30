package com.nova.backend.usuarios.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegistroUsuarioRequest(
        @NotBlank(message = "El nombre es obligatorio") @Schema(example = "Cliente Prueba") String nombre,
        @NotBlank(message = "El correo es obligatorio") @Email(message = "El correo no es válido") @Schema(example = "cliente.prueba@gmail.com") String correo,
        @NotBlank(message = "La contraseña es obligatoria") @Size(min = 8, message = "La contraseña debe tener al menos 8 caracteres") @Schema(example = "Clave12345") String password
) {}
