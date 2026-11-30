package com.nova.backend.pedidos.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/** Producto (por código) y cantidad que se quiere comprar. El precio siempre se toma de la base de datos. */
public record PedidoItemRequest(
        @Schema(example = "NS-001") String codigoProducto,
        @Schema(example = "2") Integer cantidad) {}
