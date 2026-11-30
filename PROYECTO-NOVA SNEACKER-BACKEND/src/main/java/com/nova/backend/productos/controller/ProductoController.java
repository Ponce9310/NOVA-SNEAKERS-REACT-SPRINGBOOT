package com.nova.backend.productos.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nova.backend.productos.dto.ProductoRequest;
import com.nova.backend.productos.dto.ProductoResponse;
import com.nova.backend.productos.dto.StockRequest;
import com.nova.backend.productos.service.ProductoService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Productos", description = "Catálogo de zapatillas. La lectura es pública; crear, editar y eliminar es del administrador; el vendedor solo ajusta stock.")
@RestController
@RequestMapping("/api/productos")
public class ProductoController {

    private final ProductoService service;

    public ProductoController(ProductoService service) {
        this.service = service;
    }

    // READ: listar productos (público)
    @Operation(summary = "Listar el catálogo", description = "Público.")
    @GetMapping
    public List<ProductoResponse> listar() {
        return service.listar()
                .stream()
                .map(ProductoResponse::from)
                .toList();
    }

    // READ: buscar producto por ID (público)
    @Operation(summary = "Obtener un producto por id", description = "Público.")
    @GetMapping("/{id}")
    public ProductoResponse obtener(@PathVariable Long id) {
        return ProductoResponse.from(service.obtener(id));
    }

    // CREATE: registrar producto (administrador)
    @Operation(summary = "Crear un producto", description = "Solo ADMINISTRADOR. El código debe ser único (409 si se repite); el precio debe ser mayor a 0.")
    @PostMapping
    public ResponseEntity<ProductoResponse> crear(
            @RequestBody ProductoRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ProductoResponse.from(service.crear(request)));
    }

    // UPDATE: actualizar producto (administrador)
    @Operation(summary = "Actualizar un producto", description = "Solo ADMINISTRADOR.")
    @PutMapping("/{id}")
    public ProductoResponse actualizar(
            @PathVariable Long id,
            @RequestBody ProductoRequest request) {

        return ProductoResponse.from(service.actualizar(id, request));
    }

    // UPDATE: cambiar solo el stock (administrador y vendedor)
    @Operation(summary = "Ajustar el stock de un producto", description = "ADMINISTRADOR o VENDEDOR. Fija el stock total (0 o más).")
    @PatchMapping("/{id}/stock")
    public ProductoResponse cambiarStock(
            @PathVariable Long id,
            @RequestBody StockRequest request) {

        return ProductoResponse.from(service.cambiarStock(id, request.stock()));
    }

    // DELETE: eliminar producto (administrador)
    @Operation(summary = "Eliminar un producto", description = "Solo ADMINISTRADOR. Los pedidos ya hechos conservan su copia del nombre y precio.")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
