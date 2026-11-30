package com.nova.backend.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/** Nuevo nombre que el propio usuario quiere mostrar en su cuenta. */
public record ActualizarPerfilRequest(@Schema(example = "Carla Prueba") String nombre) {}
