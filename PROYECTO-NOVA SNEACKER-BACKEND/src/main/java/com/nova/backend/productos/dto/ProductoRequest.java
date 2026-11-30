package com.nova.backend.productos.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record ProductoRequest(
        @Schema(example = "NS-013", description = "Código único") String codigo,
        @Schema(example = "Nova Air Street") String nombre,
        @Schema(example = "Zapatilla urbana de uso diario") String descripcion,
        @Schema(example = "59990", description = "Precio en pesos, mayor a 0") Integer precio,
        @Schema(example = "12", description = "Stock, 0 o más") Integer stock,
        @Schema(example = "Urbanas", allowableValues = {"Running", "Urbanas", "Basketball", "Training"}) String categoria,
        @Schema(example = "Unisex", allowableValues = {"Unisex", "Mujer", "Niños"}) String publico,
        @Schema(example = "img/productos/producto-generico.svg", description = "Opcional: si va vacía se usa la genérica") String imagen
) {}
