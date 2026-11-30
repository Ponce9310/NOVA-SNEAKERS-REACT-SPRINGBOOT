package com.nova.backend.clientes.repository;

import com.nova.backend.clientes.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    java.util.Optional<Cliente> findByUsuarioId(Long usuarioId);
}
