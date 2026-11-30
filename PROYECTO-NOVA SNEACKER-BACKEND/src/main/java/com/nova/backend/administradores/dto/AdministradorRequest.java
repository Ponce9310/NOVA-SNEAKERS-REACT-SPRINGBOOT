package com.nova.backend.administradores.dto;

public record AdministradorRequest(
        String nombre,
        String apellido,
        String telefono,
        Long usuarioId
) {}
