package com.nova.backend.vendedores.service;

import com.nova.backend.vendedores.dto.VendedorRequest;
import com.nova.backend.vendedores.model.Vendedor;
import com.nova.backend.vendedores.repository.VendedorRepository;
import com.nova.backend.usuarios.model.Usuario;
import com.nova.backend.usuarios.repository.UsuarioRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class VendedorService {

    private final VendedorRepository repository;
    private final UsuarioRepository usuarioRepository;

    public VendedorService(VendedorRepository repository, UsuarioRepository usuarioRepository) {
        this.repository = repository;
        this.usuarioRepository = usuarioRepository;
    }

    // READ: listar todos los vendedores
    @Transactional(readOnly = true)
    public List<Vendedor> listar() {
        return repository.findAll();
    }

    // READ: buscar vendedor por ID
    @Transactional(readOnly = true)
    public Vendedor obtener(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.NOT_FOUND, "Vendedor no encontrado: " + id));
    }

    // Correo del usuario del vendedor (se muestra junto a su perfil)
    @Transactional(readOnly = true)
    public String correoDe(Vendedor vendedor) {
        if (vendedor.getUsuarioId() == null) {
            return "";
        }
        return usuarioRepository.findById(vendedor.getUsuarioId())
                .map(Usuario::getCorreo)
                .orElse("");
    }

    // CREATE: registrar vendedor
    @Transactional
    public Vendedor crear(VendedorRequest request) {
        validar(request, null);

        Vendedor entity = new Vendedor();
        copiarDatos(request, entity);

        return repository.save(entity);
    }

    // UPDATE: actualizar vendedor
    @Transactional
    public Vendedor actualizar(Long id, VendedorRequest request) {
        Vendedor entity = obtener(id);
        validar(request, id);

        copiarDatos(request, entity);

        return repository.save(entity);
    }

    // DELETE: eliminar vendedor
    @Transactional
    public void eliminar(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Vendedor no encontrado: " + id);
        }

        repository.deleteById(id);
    }

    private void copiarDatos(VendedorRequest request, Vendedor entity) {
        entity.setNombre(request.nombre().trim());
        entity.setApellido(request.apellido() == null ? "" : request.apellido().trim());
        entity.setTelefono(request.telefono());
        entity.setUsuarioId(request.usuarioId());
    }

    // El vendedor debe tener nombre y estar ligado a un usuario con rol VENDEDOR (sin duplicar perfil).
    private void validar(VendedorRequest request, Long idActual) {
        if (request.nombre() == null || request.nombre().isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio");
        }
        if (request.usuarioId() == null) {
            throw new IllegalArgumentException("El usuarioId es obligatorio");
        }

        Usuario usuario = usuarioRepository.findById(request.usuarioId())
                .orElseThrow(() -> new IllegalArgumentException("El usuario indicado no existe"));
        if (!"VENDEDOR".equalsIgnoreCase(usuario.getRol())) {
            throw new IllegalArgumentException("El usuario indicado no tiene rol VENDEDOR");
        }

        repository.findByUsuarioId(request.usuarioId()).ifPresent(otro -> {
            if (!otro.getId().equals(idActual)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Ese usuario ya tiene un perfil de vendedor");
            }
        });
    }
}
