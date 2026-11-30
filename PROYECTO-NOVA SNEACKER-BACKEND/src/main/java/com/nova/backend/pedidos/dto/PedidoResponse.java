package com.nova.backend.pedidos.dto;

import com.nova.backend.pedidos.model.Pedido;

import java.time.LocalDateTime;
import java.util.List;

public record PedidoResponse(Long id, String nombre, String correo, String direccion, String metodoPago,
                             List<PedidoItemResponse> items, int total, String estado,
                             String clienteUsuario, String vendedorUsuario, LocalDateTime fecha) {

    // Los textos opcionales se devuelven como "" y no como null.
    private static String vacioSiNulo(String valor) {
        return valor == null ? "" : valor;
    }

    public static PedidoResponse from(Pedido entity) {
        return new PedidoResponse(entity.getId(), entity.getNombre(), entity.getCorreo(),
                vacioSiNulo(entity.getDireccion()), vacioSiNulo(entity.getMetodoPago()),
                entity.getItems().stream().map(PedidoItemResponse::from).toList(),
                entity.getTotal(), entity.getEstado(),
                vacioSiNulo(entity.getClienteUsuario()), vacioSiNulo(entity.getVendedorUsuario()),
                entity.getFecha());
    }
}
