
package com.nova.backend.administradores.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nova.backend.administradores.dto.AdministradorRequest;
import com.nova.backend.administradores.dto.AdministradorResponse;
import com.nova.backend.administradores.service.AdministradorService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Administradores (perfiles)", description = "Perfil asociado a cada usuario con rol ADMINISTRADOR. Solo ADMINISTRADOR.")
@RestController
@RequestMapping("/api/administradores")
public class AdministradorController {

    private final AdministradorService service;

    public AdministradorController(AdministradorService service) {
        this.service = service;
    }

    // READ: listar administradores
    @Operation(summary = "Listar perfiles de administradors", description = "Solo ADMINISTRADOR.")
    @GetMapping
    public List<AdministradorResponse> listar() {
        return service.listar()
                .stream()
                .map(AdministradorResponse::from)
                .toList();
    }

    // READ: buscar administrador por ID
    @Operation(summary = "Obtener un perfil de administrador por id", description = "Solo ADMINISTRADOR.")
    @GetMapping("/{id}")
    public AdministradorResponse obtener(@PathVariable Long id) {
        return AdministradorResponse.from(service.obtener(id));
    }

    // CREATE: registrar administrador
    @Operation(summary = "Crear un perfil de administrador", description = "Solo ADMINISTRADOR.")
    @PostMapping
    public ResponseEntity<AdministradorResponse> crear(
            @RequestBody AdministradorRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(AdministradorResponse.from(service.crear(request)));
    }

    // UPDATE: actualizar administrador
    @Operation(summary = "Actualizar un perfil de administrador", description = "Solo ADMINISTRADOR.")
    @PutMapping("/{id}")
    public AdministradorResponse actualizar(
            @PathVariable Long id,
            @RequestBody AdministradorRequest request) {

        return AdministradorResponse.from(service.actualizar(id, request));
    }

    // DELETE: eliminar administrador
    @Operation(summary = "Eliminar un perfil de administrador", description = "Solo ADMINISTRADOR.")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
