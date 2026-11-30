
package com.nova.backend.vendedores.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nova.backend.vendedores.dto.VendedorRequest;
import com.nova.backend.vendedores.dto.VendedorResponse;
import com.nova.backend.vendedores.service.VendedorService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Vendedores (perfiles)", description = "Perfil asociado a cada usuario con rol VENDEDOR. Solo ADMINISTRADOR.")
@RestController
@RequestMapping("/api/vendedores")
public class VendedorController {

    private final VendedorService service;

    public VendedorController(VendedorService service) {
        this.service = service;
    }

    // READ: listar vendedores
    @Operation(summary = "Listar perfiles de vendedors", description = "Solo ADMINISTRADOR.")
    @GetMapping
    public List<VendedorResponse> listar() {
        return service.listar()
                .stream()
                .map(this::aRespuesta)
                .toList();
    }

    // READ: buscar vendedor por ID
    @Operation(summary = "Obtener un perfil de vendedor por id", description = "Solo ADMINISTRADOR.")
    @GetMapping("/{id}")
    public VendedorResponse obtener(@PathVariable Long id) {
        return aRespuesta(service.obtener(id));
    }

    // CREATE: registrar vendedor
    @Operation(summary = "Crear un perfil de vendedor", description = "Solo ADMINISTRADOR.")
    @PostMapping
    public ResponseEntity<VendedorResponse> crear(
            @RequestBody VendedorRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(aRespuesta(service.crear(request)));
    }

    // UPDATE: actualizar vendedor
    @Operation(summary = "Actualizar un perfil de vendedor", description = "Solo ADMINISTRADOR.")
    @PutMapping("/{id}")
    public VendedorResponse actualizar(
            @PathVariable Long id,
            @RequestBody VendedorRequest request) {

        return aRespuesta(service.actualizar(id, request));
    }

    private VendedorResponse aRespuesta(com.nova.backend.vendedores.model.Vendedor vendedor) {
        return VendedorResponse.from(vendedor, service.correoDe(vendedor));
    }

    // DELETE: eliminar vendedor
    @Operation(summary = "Eliminar un perfil de vendedor", description = "Solo ADMINISTRADOR.")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
