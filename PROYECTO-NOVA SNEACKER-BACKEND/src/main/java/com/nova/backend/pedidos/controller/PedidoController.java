package com.nova.backend.pedidos.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nova.backend.pedidos.dto.CambiarEstadoRequest;
import com.nova.backend.pedidos.dto.PedidoRequest;
import com.nova.backend.pedidos.dto.PedidoResponse;
import com.nova.backend.pedidos.service.PedidoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Pedidos", description = "Compras de clientes y ventas de vendedores, con control de stock y estados. Cada rol ve solo lo suyo.")
@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoService service;

    public PedidoController(PedidoService service) {
        this.service = service;
    }

    // READ: listar pedidos (cada rol ve lo suyo)
    @Operation(summary = "Listar pedidos", description = "El administrador ve todos; el cliente, sus compras; el vendedor, sus ventas.")
    @GetMapping
    public List<PedidoResponse> listar(Authentication authentication) {
        return service.listar(authentication).stream().map(PedidoResponse::from).toList();
    }

    // READ: buscar pedido por ID
    @Operation(summary = "Obtener un pedido por id", description = "Solo el administrador, el cliente dueño o el vendedor que registró la venta (403 en otro caso).")
    @GetMapping("/{id}")
    public PedidoResponse obtener(@PathVariable Long id, Authentication authentication) {
        return PedidoResponse.from(service.obtener(id, authentication));
    }

    // CREATE: crear pedido (cliente o vendedor)
    @Operation(summary = "Crear un pedido (compra o venta)", description = "CLIENTE (compra para sí mismo) o VENDEDOR (registra una venta a nombre de un cliente). El precio se toma de la base de datos; se valida todo el stock antes de descontar (409 si falta). Queda en estado Pendiente.")
    @PostMapping
    public ResponseEntity<PedidoResponse> crear(@RequestBody PedidoRequest request,
                                                Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(PedidoResponse.from(service.crear(request, authentication)));
    }

    // UPDATE: administrador corrige datos de contacto y entrega
    @Operation(summary = "Corregir datos de contacto de un pedido", description = "Solo ADMINISTRADOR. Los productos del pedido no se modifican.")
    @PutMapping("/{id}")
    public PedidoResponse actualizar(@PathVariable Long id,
                                     @RequestBody PedidoRequest request,
                                     Authentication authentication) {
        return PedidoResponse.from(service.actualizar(id, request, authentication));
    }

    // Cambia el estado: Enviado, Entregado o Cancelado (según el rol).
    @Operation(summary = "Cambiar el estado de un pedido", description = "El estado solo avanza: Pendiente → Enviado → Entregado; se puede Cancelar hasta la entrega (devuelve el stock). ADMINISTRADOR en cualquier pedido, VENDEDOR en sus ventas y CLIENTE solo para cancelar sus pedidos pendientes. Cambio no permitido: 409.")
    @PatchMapping("/{id}/estado")
    public PedidoResponse cambiarEstado(@PathVariable Long id,
                                        @RequestBody CambiarEstadoRequest request,
                                        Authentication authentication) {
        return PedidoResponse.from(service.cambiarEstado(id, request.estado(), authentication));
    }

    // DELETE: eliminar pedido (administrador)
    @Operation(summary = "Eliminar un pedido", description = "Solo ADMINISTRADOR. Si seguía Pendiente o Enviado, devuelve el stock.")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id, Authentication authentication) {
        service.eliminar(id, authentication);
    }
}
