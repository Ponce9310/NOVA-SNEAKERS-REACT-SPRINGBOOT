package com.nova.backend.administradores.dto;

public record AdministradorResponse(Long id, String nombre, String apellido, String telefono, Long usuarioId) {
    public static AdministradorResponse from(com.nova.backend.administradores.model.Administrador entity) {
        return new AdministradorResponse(entity.getId(), entity.getNombre(), entity.getApellido(), entity.getTelefono(), entity.getUsuarioId());
    }
}
