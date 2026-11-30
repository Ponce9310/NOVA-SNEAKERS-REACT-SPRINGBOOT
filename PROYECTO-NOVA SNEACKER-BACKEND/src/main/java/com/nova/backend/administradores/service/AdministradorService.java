
package com.nova.backend.administradores.service;

import com.nova.backend.administradores.dto.AdministradorRequest;
import com.nova.backend.administradores.model.Administrador;
import com.nova.backend.administradores.repository.AdministradorRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AdministradorService {

    private final AdministradorRepository repository;

    public AdministradorService(AdministradorRepository repository) {
        this.repository = repository;
    }

    // READ: listar administradores
    @Transactional(readOnly = true)
    public List<Administrador> listar() {
        return repository.findAll();
    }

    // READ: buscar administrador por ID
    @Transactional(readOnly = true)
    public Administrador obtener(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.NOT_FOUND, "Administrador no encontrado: " + id));
    }

    // CREATE: registrar administrador
    @Transactional
    public Administrador crear(AdministradorRequest request) {
        Administrador entity = new Administrador();

        entity.setNombre(request.nombre());
        entity.setApellido(request.apellido());
        entity.setTelefono(request.telefono());
        entity.setUsuarioId(request.usuarioId());

        return repository.save(entity);
    }

    // UPDATE: actualizar administrador
    @Transactional
    public Administrador actualizar(Long id, AdministradorRequest request) {
        Administrador entity = obtener(id);

        entity.setNombre(request.nombre());
        entity.setApellido(request.apellido());
        entity.setTelefono(request.telefono());
        entity.setUsuarioId(request.usuarioId());

        return repository.save(entity);
    }

    // DELETE: eliminar administrador
    @Transactional
    public void eliminar(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Administrador no encontrado: " + id);
        }

        repository.deleteById(id);
    }
}
