package com.nova.backend.pedidos.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/**
 * Cliente: nombre y correo se toman de su cuenta. Vendedor: debe indicar los datos de su cliente.
 * En PUT (administrador) solo se cambian nombre, correo, dirección y método de pago; los ítems no se modifican.
 */
public record PedidoRequest(
        @Schema(example = "Usuario Nova", description = "Solo para VENDEDOR: nombre del cliente") String nombre,
        @Schema(example = "usuario@novasneakers.cl", description = "Solo para VENDEDOR: correo del cliente") String correo,
        @Schema(example = "Av. Providencia 1234, Santiago") String direccion,
        @Schema(example = "Tarjeta de crédito o débito (simulado)") String metodoPago,
        List<PedidoItemRequest> items
) {}
