package com.nova.backend.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/** Contraseña actual (para confirmar que es el dueño) y la nueva contraseña. */
public record CambiarPasswordRequest(
        @Schema(example = "Usuario123") String passwordActual,
        @Schema(example = "NuevaClave123", description = "Mínimo 8 caracteres y distinta de la actual") String passwordNueva) {}
