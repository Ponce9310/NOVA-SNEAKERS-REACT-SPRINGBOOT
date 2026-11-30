package com.nova.backend.pedidos.repository;

import com.nova.backend.pedidos.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    // Un cliente ve los pedidos hechos con su sesión o a nombre de su correo (ventas de un vendedor).
    List<Pedido> findByClienteUsuarioIgnoreCaseOrCorreoIgnoreCase(String clienteUsuario, String correo);

    List<Pedido> findByVendedorUsuarioIgnoreCase(String vendedorUsuario);
}
