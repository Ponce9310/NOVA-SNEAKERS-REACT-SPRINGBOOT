package com.nova.backend.productos.service;

import com.nova.backend.productos.dto.ProductoRequest;
import com.nova.backend.productos.model.Producto;
import com.nova.backend.productos.repository.ProductoRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
public class ProductoService {

    private static final Set<String> CATEGORIAS = Set.of("Running", "Urbanas", "Basketball", "Training");
    private static final Set<String> PUBLICOS = Set.of("Unisex", "Mujer", "Niños");
    private static final String IMAGEN_GENERICA = "img/productos/producto-generico.svg";

    private final ProductoRepository repository;

    public ProductoService(ProductoRepository repository) {
        this.repository = repository;
    }

    // READ: listar todos los productos
    @Transactional(readOnly = true)
    public List<Producto> listar() {
        return repository.findAll();
    }

    // READ: buscar producto por ID
    @Transactional(readOnly = true)
    public Producto obtener(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado: " + id));
    }

    // CREATE: registrar producto
    @Transactional
    public Producto crear(ProductoRequest request) {
        validar(request, null);

        Producto entity = new Producto();
        copiarDatos(request, entity);

        return repository.save(entity);
    }

    // UPDATE: actualizar producto
    @Transactional
    public Producto actualizar(Long id, ProductoRequest request) {
        Producto entity = obtener(id);
        validar(request, id);

        copiarDatos(request, entity);

        return repository.save(entity);
    }

    // UPDATE: cambiar solo el stock (administrador y vendedor)
    @Transactional
    public Producto cambiarStock(Long id, Integer stock) {
        Producto entity = obtener(id);

        if (stock == null || stock < 0) {
            throw new IllegalArgumentException("El stock debe ser un número entero de 0 o más");
        }

        entity.setStock(stock);

        return repository.save(entity);
    }

    // DELETE: eliminar producto (los pedidos ya hechos conservan su copia del nombre y precio)
    @Transactional
    public void eliminar(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado: " + id);
        }

        repository.deleteById(id);
    }

    private void copiarDatos(ProductoRequest request, Producto entity) {
        entity.setCodigo(request.codigo().trim().toUpperCase());
        entity.setNombre(request.nombre().trim());
        entity.setDescripcion(request.descripcion().trim());
        entity.setPrecio(request.precio());
        entity.setStock(request.stock());
        entity.setCategoria(request.categoria());
        entity.setPublico(request.publico());
        entity.setImagen(request.imagen() == null || request.imagen().isBlank()
                ? IMAGEN_GENERICA
                : request.imagen().trim());
    }

    // Todos los datos son obligatorios y el código no puede repetirse.
    private void validar(ProductoRequest request, Long idActual) {
        if (request.codigo() == null || request.codigo().isBlank()) {
            throw new IllegalArgumentException("El código es obligatorio");
        }
        if (request.nombre() == null || request.nombre().isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio");
        }
        if (request.descripcion() == null || request.descripcion().isBlank()) {
            throw new IllegalArgumentException("La descripción es obligatoria");
        }
        if (request.precio() == null || request.precio() <= 0) {
            throw new IllegalArgumentException("El precio debe ser un número entero mayor a 0");
        }
        if (request.stock() == null || request.stock() < 0) {
            throw new IllegalArgumentException("El stock debe ser un número entero de 0 o más");
        }
        if (request.categoria() == null || !CATEGORIAS.contains(request.categoria())) {
            throw new IllegalArgumentException("La categoría debe ser Running, Urbanas, Basketball o Training");
        }
        if (request.publico() == null || !PUBLICOS.contains(request.publico())) {
            throw new IllegalArgumentException("El público debe ser Unisex, Mujer o Niños");
        }

        repository.findByCodigoIgnoreCase(request.codigo().trim()).ifPresent(otro -> {
            if (!otro.getId().equals(idActual)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Ya existe un producto con el código " + otro.getCodigo());
            }
        });
    }
}
