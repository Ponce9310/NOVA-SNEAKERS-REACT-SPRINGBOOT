package com.nova.backend.auth.repository;

import com.nova.backend.usuarios.repository.UsuarioRepository;
import org.springframework.stereotype.Repository;

/** Punto de acceso de autenticación reutilizando el repositorio único de usuarios. */
@Repository
public class AuthRepository {
    private final UsuarioRepository usuarioRepository;
    public AuthRepository(UsuarioRepository usuarioRepository) { this.usuarioRepository = usuarioRepository; }
    public UsuarioRepository usuarios() { return usuarioRepository; }
}
