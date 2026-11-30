package com.nova.backend.productos.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/** Nuevo stock total de un producto (lo usan el administrador y el vendedor). */
public record StockRequest(@Schema(example = "40") Integer stock) {}
