package com.nova.backend.reportes.dto;

public record VentasPorVendedorResponse(String vendedor, String nombre, long cantidadVentas, long totalVendido) {}
