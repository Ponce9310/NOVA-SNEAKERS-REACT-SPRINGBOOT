package com.nova.backend.pedidos.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/** Nuevo estado del pedido: "Enviado", "Entregado" o "Cancelado". */
public record CambiarEstadoRequest(
        @Schema(example = "Enviado", allowableValues = {"Enviado", "Entregado", "Cancelado"}) String estado) {}
