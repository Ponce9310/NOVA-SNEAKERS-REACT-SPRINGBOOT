package com.nova.backend.auth.dto;

import com.nova.backend.usuarios.model.Usuario;

public record PerfilResponse(Long id, String nombre, String correo, String rol) {

    public static PerfilResponse from(Usuario entity) {
        return new PerfilResponse(entity.getId(), entity.getNombre(), entity.getCorreo(), entity.getRol());
    }
}
