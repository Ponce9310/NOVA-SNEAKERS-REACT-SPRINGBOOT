package com.nova.backend.vendedores.dto;

public record VendedorRequest(
        String nombre,
        String apellido,
        String telefono,
        Long usuarioId
) {}
