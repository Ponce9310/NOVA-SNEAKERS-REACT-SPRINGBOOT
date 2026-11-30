package com.nova.backend.productos.dto;

import com.nova.backend.productos.model.Producto;

public record ProductoResponse(Long id, String codigo, String nombre, String descripcion, int precio,
                               int stock, String categoria, String publico, String imagen) {

    public static ProductoResponse from(Producto entity) {
        return new ProductoResponse(entity.getId(), entity.getCodigo(), entity.getNombre(), entity.getDescripcion(),
                entity.getPrecio(), entity.getStock(), entity.getCategoria(), entity.getPublico(), entity.getImagen());
    }
}
