package com.nova.backend.reportes.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nova.backend.reportes.dto.ReporteResumenResponse;
import com.nova.backend.reportes.dto.StockBajoResponse;
import com.nova.backend.reportes.dto.VentasPorVendedorResponse;
import com.nova.backend.reportes.service.ReporteService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Reportes", description = "Resúmenes calculados a partir de los pedidos y del catálogo.")
@RestController
@RequestMapping("/api/reportes")
public class ReporteController {

    private final ReporteService service;
    public ReporteController(ReporteService service) { this.service = service; }

    @Operation(summary = "Resumen de ventas", description = "ADMINISTRADOR (toda la tienda) o VENDEDOR (solo sus ventas). Las ventas canceladas no suman.")
    @GetMapping("/resumen")
    public ReporteResumenResponse obtenerResumen(Authentication authentication) {
        return service.obtenerResumen(authentication);
    }

    @Operation(summary = "Ventas por vendedor", description = "Solo ADMINISTRADOR.")
    @GetMapping("/ventas-por-vendedor")
    public List<VentasPorVendedorResponse> ventasPorVendedor() { return service.ventasPorVendedor(); }

    @Operation(summary = "Productos con stock bajo", description = "ADMINISTRADOR o VENDEDOR. Productos con 5 unidades o menos.")
    @GetMapping("/stock-bajo")
    public List<StockBajoResponse> stockBajo() { return service.stockBajo(); }
}
