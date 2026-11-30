package com.nova.backend.clientes.dto;

public record ClienteRequest(
        String nombre,
        String apellido,
        String telefono,
        Long usuarioId
) {}
