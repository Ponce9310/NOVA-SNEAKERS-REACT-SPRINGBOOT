package com.nova.backend.clientes.dto;

public record ClienteResponse(Long id, String nombre, String apellido, String telefono, Long usuarioId) {
    public static ClienteResponse from(com.nova.backend.clientes.model.Cliente entity) {
        return new ClienteResponse(entity.getId(), entity.getNombre(), entity.getApellido(), entity.getTelefono(), entity.getUsuarioId());
    }
}
