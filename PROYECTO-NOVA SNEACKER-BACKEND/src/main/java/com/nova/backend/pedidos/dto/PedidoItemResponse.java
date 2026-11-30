package com.nova.backend.pedidos.dto;

import com.nova.backend.pedidos.model.PedidoItem;

public record PedidoItemResponse(String codigoProducto, String nombreProducto, int precio, int cantidad, int subtotal) {

    public static PedidoItemResponse from(PedidoItem entity) {
        return new PedidoItemResponse(entity.getCodigoProducto(), entity.getNombreProducto(),
                entity.getPrecio(), entity.getCantidad(), entity.getPrecio() * entity.getCantidad());
    }
}
