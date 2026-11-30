
package com.nova.backend.clientes.service;

import com.nova.backend.clientes.dto.ClienteRequest;
import com.nova.backend.clientes.model.Cliente;
import com.nova.backend.clientes.repository.ClienteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ClienteService {

    private final ClienteRepository repository;

    public ClienteService(ClienteRepository repository) {
        this.repository = repository;
    }

    // READ: listar todos los clientes
    @Transactional(readOnly = true)
    public List<Cliente> listar() {
        return repository.findAll();
    }

    // READ: buscar cliente por ID
    @Transactional(readOnly = true)
    public Cliente obtener(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente no encontrado: " + id));
    }

    // CREATE: registrar cliente
    @Transactional
    public Cliente crear(ClienteRequest request) {
        Cliente entity = new Cliente();

        entity.setNombre(request.nombre());
        entity.setApellido(request.apellido());
        entity.setTelefono(request.telefono());
        entity.setUsuarioId(request.usuarioId());

        return repository.save(entity);
    }

    // UPDATE: actualizar cliente
    @Transactional
    public Cliente actualizar(Long id, ClienteRequest request) {
        Cliente entity = obtener(id);

        entity.setNombre(request.nombre());
        entity.setApellido(request.apellido());
        entity.setTelefono(request.telefono());
        entity.setUsuarioId(request.usuarioId());

        return repository.save(entity);
    }

    // DELETE: eliminar cliente
    @Transactional
    public void eliminar(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente no encontrado: " + id);
        }

        repository.deleteById(id);
    }
}
