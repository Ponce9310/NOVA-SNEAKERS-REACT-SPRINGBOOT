package com.nova.backend.reportes.service;

import com.nova.backend.pedidos.model.Pedido;
import com.nova.backend.pedidos.model.PedidoItem;
import com.nova.backend.pedidos.service.PedidoService;
import com.nova.backend.productos.service.ProductoService;
import com.nova.backend.reportes.dto.ReporteResumenResponse;
import com.nova.backend.reportes.dto.StockBajoResponse;
import com.nova.backend.reportes.dto.VentasPorVendedorResponse;
import com.nova.backend.usuarios.repository.UsuarioRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReporteService {

    private static final int STOCK_BAJO = 5;

    private final PedidoService pedidoService;
    private final ProductoService productoService;
    private final UsuarioRepository usuarioRepository;

    public ReporteService(PedidoService pedidoService,
                          ProductoService productoService,
                          UsuarioRepository usuarioRepository) {
        this.pedidoService = pedidoService;
        this.productoService = productoService;
        this.usuarioRepository = usuarioRepository;
    }

    // El administrador ve toda la tienda; el vendedor, solo sus ventas.
    @Transactional(readOnly = true)
    public ReporteResumenResponse obtenerResumen(Authentication authentication) {
        List<Pedido> pedidos = pedidoService.listar(authentication);
        List<Pedido> vigentes = pedidos.stream().filter(p -> !estado(p, "Cancelado")).toList();

        long ventasTotales = vigentes.stream().mapToLong(Pedido::getTotal).sum();
        long unidades = vigentes.stream()
                .flatMap(p -> p.getItems().stream())
                .mapToLong(PedidoItem::getCantidad)
                .sum();
        long ticketPromedio = vigentes.isEmpty() ? 0 : Math.round((double) ventasTotales / vigentes.size());

        return new ReporteResumenResponse(
                pedidos.size(),
                pedidos.stream().filter(p -> estado(p, "Pendiente")).count(),
                pedidos.stream().filter(p -> estado(p, "Enviado")).count(),
                pedidos.stream().filter(p -> estado(p, "Entregado")).count(),
                pedidos.stream().filter(p -> estado(p, "Cancelado")).count(),
                unidades, ventasTotales, ticketPromedio);
    }

    // Solo administrador: cuántas ventas y cuánto vendió cada vendedor.
    @Transactional(readOnly = true)
    public List<VentasPorVendedorResponse> ventasPorVendedor() {
        Map<String, long[]> acumulado = new LinkedHashMap<>();
        for (Pedido pedido : pedidoService.listarTodosParaReportes()) {
            if (pedido.getVendedorUsuario() == null || estado(pedido, "Cancelado")) continue;
            long[] datos = acumulado.computeIfAbsent(pedido.getVendedorUsuario().toLowerCase(), clave -> new long[2]);
            datos[0] += 1;
            datos[1] += pedido.getTotal();
        }
        return acumulado.entrySet().stream()
                .map(entrada -> new VentasPorVendedorResponse(
                        entrada.getKey(),
                        usuarioRepository.findByCorreo(entrada.getKey())
                                .map(usuario -> usuario.getNombre())
                                .orElse(entrada.getKey()),
                        entrada.getValue()[0],
                        entrada.getValue()[1]))
                .sorted(Comparator.comparingLong(VentasPorVendedorResponse::totalVendido).reversed())
                .toList();
    }

    // Productos con 5 unidades o menos, de menor a mayor stock.
    @Transactional(readOnly = true)
    public List<StockBajoResponse> stockBajo() {
        return productoService.listar().stream()
                .filter(producto -> producto.getStock() <= STOCK_BAJO)
                .sorted(Comparator.comparingInt(producto -> producto.getStock()))
                .map(producto -> new StockBajoResponse(producto.getCodigo(), producto.getNombre(), producto.getStock()))
                .toList();
    }

    private boolean estado(Pedido pedido, String estado) {
        return pedido.getEstado() != null && pedido.getEstado().equalsIgnoreCase(estado);
    }
}
