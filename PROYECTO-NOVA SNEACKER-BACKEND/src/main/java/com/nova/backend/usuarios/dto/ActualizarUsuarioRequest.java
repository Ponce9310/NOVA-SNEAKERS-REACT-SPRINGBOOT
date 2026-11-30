package com.nova.backend.usuarios.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/** El administrador puede cambiar nombre, correo y (opcionalmente) el rol. Si rol viene vacío, no cambia. */
public record ActualizarUsuarioRequest(

        @NotBlank(message = "El nombre es obligatorio")
        @Schema(example = "Vendedora") String nombre,

        @NotBlank(message = "El correo es obligatorio")
        @Email(message = "El correo no es válido")
        @Schema(example = "vendedora@novasneakers.cl") String correo,

        @Schema(example = "CLIENTE", allowableValues = {"CLIENTE", "VENDEDOR", "ADMINISTRADOR"}) String rol

) {}
