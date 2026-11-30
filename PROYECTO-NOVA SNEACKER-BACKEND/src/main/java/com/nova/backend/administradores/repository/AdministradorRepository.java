package com.nova.backend.administradores.repository;

import com.nova.backend.administradores.model.Administrador;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdministradorRepository extends JpaRepository<Administrador, Long> {

    java.util.Optional<Administrador> findByUsuarioId(Long usuarioId);
}
