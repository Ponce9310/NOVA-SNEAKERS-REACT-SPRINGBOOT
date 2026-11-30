package com.nova.backend.reportes.dto;

/** Las ventas canceladas no suman a unidades, ventas totales ni ticket promedio. */
public record ReporteResumenResponse(long totalPedidos, long pendientes, long enviados, long entregados,
                                     long cancelados, long unidadesVendidas, long ventasTotales,
                                     long ticketPromedio) {}
