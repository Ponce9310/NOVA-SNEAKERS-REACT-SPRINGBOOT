
package com.nova.backend.clientes.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nova.backend.clientes.dto.ClienteRequest;
import com.nova.backend.clientes.dto.ClienteResponse;
import com.nova.backend.clientes.service.ClienteService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Clientes (perfiles)", description = "Perfil asociado a cada usuario con rol CLIENTE. Solo ADMINISTRADOR.")
@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteService service;

    public ClienteController(ClienteService service) {
        this.service = service;
    }

    // READ: listar clientes
    @Operation(summary = "Listar perfiles de clientes", description = "Solo ADMINISTRADOR.")
    @GetMapping
    public List<ClienteResponse> listar() {
        return service.listar()
                .stream()
                .map(ClienteResponse::from)
                .toList();
    }

    // READ: buscar cliente por ID
    @Operation(summary = "Obtener un perfil de cliente por id", description = "Solo ADMINISTRADOR.")
    @GetMapping("/{id}")
    public ClienteResponse obtener(@PathVariable Long id) {
        return ClienteResponse.from(service.obtener(id));
    }

    // CREATE: registrar cliente
    @Operation(summary = "Crear un perfil de cliente", description = "Solo ADMINISTRADOR.")
    @PostMapping
    public ResponseEntity<ClienteResponse> crear(
            @RequestBody ClienteRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ClienteResponse.from(service.crear(request)));
    }

    // UPDATE: actualizar cliente
    @Operation(summary = "Actualizar un perfil de cliente", description = "Solo ADMINISTRADOR.")
    @PutMapping("/{id}")
    public ClienteResponse actualizar(
            @PathVariable Long id,
            @RequestBody ClienteRequest request) {

        return ClienteResponse.from(service.actualizar(id, request));
    }

    // DELETE: eliminar cliente
    @Operation(summary = "Eliminar un perfil de cliente", description = "Solo ADMINISTRADOR.")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
