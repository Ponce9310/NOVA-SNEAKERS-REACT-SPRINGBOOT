package com.nova.backend.vendedores.dto;

import com.nova.backend.vendedores.model.Vendedor;

public record VendedorResponse(Long id, String nombre, String apellido, String telefono, Long usuarioId, String correo) {

    public static VendedorResponse from(Vendedor entity, String correo) {
        return new VendedorResponse(entity.getId(), entity.getNombre(), entity.getApellido(),
                entity.getTelefono(), entity.getUsuarioId(), correo);
    }
}
