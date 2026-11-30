
package com.nova.backend.usuarios.dto;

public record UsuarioResponse(
        Long id,
        String nombre,
        String apellido,
        String correo,
        String rol
) {}
