package com.nova.backend.usuarios.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Lo usa el administrador para crear usuarios con cualquier rol. */
public record CrearUsuarioRequest(
        @NotBlank(message = "El nombre es obligatorio") @Schema(example = "Vendedora") String nombre,
        @Schema(example = "Prueba") String apellido,
        @NotBlank(message = "El correo es obligatorio") @Email(message = "El correo no es válido") @Schema(example = "vendedora@novasneakers.cl") String correo,
        @NotBlank(message = "La contraseña es obligatoria") @Size(min = 8, message = "La contraseña debe tener al menos 8 caracteres") @Schema(example = "Vende2123") String password,
        @NotBlank(message = "El rol es obligatorio") @Schema(example = "VENDEDOR", allowableValues = {"CLIENTE", "VENDEDOR", "ADMINISTRADOR"}) String rol
) {}
