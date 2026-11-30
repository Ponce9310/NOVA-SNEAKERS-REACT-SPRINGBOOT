package com.nova.backend.auth.model;

/** Modelo de respuesta de sesión; no se persiste en base de datos. */
public record TokenSesion(String token, String tipo) {}
