package com.nova.backend.pedidos.service;

import com.nova.backend.pedidos.dto.PedidoItemRequest;
import com.nova.backend.pedidos.dto.PedidoRequest;
import com.nova.backend.pedidos.model.Pedido;
import com.nova.backend.pedidos.model.PedidoItem;
import com.nova.backend.pedidos.repository.PedidoRepository;
import com.nova.backend.productos.model.Producto;
import com.nova.backend.productos.repository.ProductoRepository;
import com.nova.backend.usuarios.model.Usuario;
import com.nova.backend.usuarios.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class PedidoService {

    // Mismos estados que usa el frontend: Pendiente -> Enviado -> Entregado (o Cancelado hasta la entrega).
    private static final String PENDIENTE = "Pendiente";
    private static final String ENVIADO = "Enviado";
    private static final String ENTREGADO = "Entregado";
    private static final String CANCELADO = "Cancelado";

    private final PedidoRepository repository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    public PedidoService(PedidoRepository repository,
                         ProductoRepository productoRepository,
                         UsuarioRepository usuarioRepository) {
        this.repository = repository;
        this.productoRepository = productoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // READ: cada rol ve lo suyo (administrador: todo; cliente: sus compras; vendedor: sus ventas)
    @Transactional(readOnly = true)
    public List<Pedido> listar(Authentication authentication) {
        String rol = obtenerRol(authentication);
        List<Pedido> pedidos;
        if (rol.equals("ADMINISTRADOR")) {
            pedidos = repository.findAll();
        } else if (rol.equals("CLIENTE")) {
            pedidos = repository.findByClienteUsuarioIgnoreCaseOrCorreoIgnoreCase(
                    authentication.getName(), authentication.getName());
        } else if (rol.equals("VENDEDOR")) {
            pedidos = repository.findByVendedorUsuarioIgnoreCase(authentication.getName());
        } else {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Rol sin permisos para pedidos");
        }
        return pedidos.stream()
                .sorted(Comparator.comparing(Pedido::getFecha).reversed())
                .toList();
    }

    // READ: buscar pedido por ID
    @Transactional(readOnly = true)
    public Pedido obtener(Long id, Authentication authentication) {
        Pedido pedido = buscarPorId(id);
        verificarLectura(pedido, authentication);
        return pedido;
    }

    // CREATE: un cliente compra para sí mismo; un vendedor registra una venta a nombre de su cliente
    @Transactional
    public Pedido crear(PedidoRequest request, Authentication authentication) {
        String rol = obtenerRol(authentication);
        if (!rol.equals("CLIENTE") && !rol.equals("VENDEDOR")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Solo un cliente o un vendedor puede crear pedidos");
        }
        if (esVacio(request.direccion())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La dirección de entrega es obligatoria");
        }

        Pedido pedido = new Pedido();
        if (rol.equals("CLIENTE")) {
            Usuario cliente = usuarioRepository.findByCorreo(authentication.getName())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
            pedido.setNombre(cliente.getNombre());
            pedido.setCorreo(cliente.getCorreo());
            pedido.setClienteUsuario(cliente.getCorreo());
        } else {
            if (esVacio(request.nombre()) || esVacio(request.correo()) || !request.correo().contains("@")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "El nombre y un correo válido del cliente son obligatorios");
            }
            pedido.setNombre(request.nombre().trim());
            pedido.setCorreo(request.correo().trim().toLowerCase(Locale.ROOT));
            pedido.setVendedorUsuario(authentication.getName());
        }
        pedido.setDireccion(request.direccion().trim());
        pedido.setMetodoPago(esVacio(request.metodoPago()) ? "Sin especificar" : request.metodoPago().trim());
        pedido.setEstado(PENDIENTE);
        pedido.setFecha(LocalDateTime.now());

        // Se juntan las líneas repetidas y se valida TODO el stock antes de descontar nada;
        // el precio de cada línea sale de la base de datos, nunca de la petición.
        Map<Producto, Integer> compras = new LinkedHashMap<>();
        for (Map.Entry<String, Integer> linea : juntarLineas(request.items()).entrySet()) {
            Producto producto = productoRepository.findByCodigoIgnoreCase(linea.getKey())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "El producto " + linea.getKey() + " no existe"));
            if (producto.getStock() < linea.getValue()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "No hay stock suficiente de " + producto.getNombre()
                                + " (disponible: " + producto.getStock() + ")");
            }
            compras.put(producto, linea.getValue());
        }

        int total = 0;
        for (Map.Entry<Producto, Integer> compra : compras.entrySet()) {
            Producto producto = compra.getKey();
            int cantidad = compra.getValue();
            producto.setStock(producto.getStock() - cantidad);
            productoRepository.save(producto);

            PedidoItem item = new PedidoItem();
            item.setCodigoProducto(producto.getCodigo());
            item.setNombreProducto(producto.getNombre());
            item.setPrecio(producto.getPrecio());
            item.setCantidad(cantidad);
            pedido.getItems().add(item);
            total += producto.getPrecio() * cantidad;
        }
        pedido.setTotal(total);

        return repository.save(pedido);
    }

    // UPDATE: el administrador corrige los datos de contacto y entrega (los ítems no cambian)
    @Transactional
    public Pedido actualizar(Long id, PedidoRequest request, Authentication authentication) {
        exigirAdministrador(authentication);
        Pedido pedido = buscarPorId(id);

        if (esVacio(request.nombre()) || esVacio(request.correo()) || !request.correo().contains("@")
                || esVacio(request.direccion())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Nombre, correo válido y dirección son obligatorios");
        }

        pedido.setNombre(request.nombre().trim());
        pedido.setCorreo(request.correo().trim().toLowerCase(Locale.ROOT));
        pedido.setDireccion(request.direccion().trim());
        if (!esVacio(request.metodoPago())) pedido.setMetodoPago(request.metodoPago().trim());

        return repository.save(pedido);
    }

    // Cambia el estado: el administrador cualquier pedido, el vendedor sus ventas y el cliente cancela sus pendientes.
    @Transactional
    public Pedido cambiarEstado(Long id, String estado, Authentication authentication) {
        Pedido pedido = buscarPorId(id);
        String rol = obtenerRol(authentication);
        String nuevo = normalizarEstado(estado);

        if (rol.equals("VENDEDOR")) {
            if (!esMismoCorreo(pedido.getVendedorUsuario(), authentication.getName())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Esta venta no fue registrada por ti");
            }
        } else if (rol.equals("CLIENTE")) {
            if (!esDelCliente(pedido, authentication.getName())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Este pedido no es tuyo");
            }
            if (!nuevo.equals(CANCELADO) || !PENDIENTE.equals(pedido.getEstado())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "El cliente solo puede cancelar sus pedidos pendientes");
            }
        } else if (!rol.equals("ADMINISTRADOR")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Rol sin permisos para cambiar el estado");
        }

        if (!transicionPermitida(pedido.getEstado(), nuevo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "No se puede pasar de " + pedido.getEstado() + " a " + nuevo);
        }

        // Al cancelar, el stock vuelve al catálogo.
        if (nuevo.equals(CANCELADO)) {
            reponerStock(pedido);
        }
        pedido.setEstado(nuevo);
        return repository.save(pedido);
    }

    // DELETE: solo el administrador; si el pedido seguía activo, devuelve el stock
    @Transactional
    public void eliminar(Long id, Authentication authentication) {
        exigirAdministrador(authentication);
        Pedido pedido = buscarPorId(id);

        if (PENDIENTE.equals(pedido.getEstado()) || ENVIADO.equals(pedido.getEstado())) {
            reponerStock(pedido);
        }
        repository.delete(pedido);
    }

    @Transactional(readOnly = true)
    public List<Pedido> listarTodosParaReportes() {
        return repository.findAll();
    }

    // Suma las cantidades de un mismo código y valida cada línea.
    private Map<String, Integer> juntarLineas(List<PedidoItemRequest> items) {
        if (items == null || items.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El pedido debe tener al menos un producto");
        }
        Map<String, Integer> lineas = new LinkedHashMap<>();
        for (PedidoItemRequest item : items) {
            if (item == null || esVacio(item.codigoProducto()) || item.cantidad() == null || item.cantidad() < 1) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Cada producto necesita un código y una cantidad mayor a 0");
            }
            lineas.merge(item.codigoProducto().trim().toUpperCase(Locale.ROOT), item.cantidad(), Integer::sum);
        }
        return lineas;
    }

    private void reponerStock(Pedido pedido) {
        for (PedidoItem item : pedido.getItems()) {
            productoRepository.findByCodigoIgnoreCase(item.getCodigoProducto()).ifPresent(producto -> {
                producto.setStock(producto.getStock() + item.getCantidad());
                productoRepository.save(producto);
            });
        }
    }

    // Flujo permitido: Pendiente -> Enviado -> Entregado; cancelar hasta antes de la entrega.
    private boolean transicionPermitida(String actual, String nuevo) {
        if (PENDIENTE.equals(actual)) {
            return nuevo.equals(ENVIADO) || nuevo.equals(ENTREGADO) || nuevo.equals(CANCELADO);
        }
        if (ENVIADO.equals(actual)) {
            return nuevo.equals(ENTREGADO) || nuevo.equals(CANCELADO);
        }
        return false;
    }

    private String normalizarEstado(String estado) {
        if (esVacio(estado)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debes indicar el nuevo estado del pedido");
        }
        for (String valido : List.of(PENDIENTE, ENVIADO, ENTREGADO, CANCELADO)) {
            if (valido.equalsIgnoreCase(estado.trim())) return valido;
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "El estado debe ser Pendiente, Enviado, Entregado o Cancelado");
    }

    private Pedido buscarPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Pedido no encontrado: " + id));
    }

    private void verificarLectura(Pedido pedido, Authentication authentication) {
        String rol = obtenerRol(authentication);
        if (rol.equals("ADMINISTRADOR")) return;
        if (rol.equals("CLIENTE") && esDelCliente(pedido, authentication.getName())) return;
        if (rol.equals("VENDEDOR") && esMismoCorreo(pedido.getVendedorUsuario(), authentication.getName())) return;
        throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "No tienes permiso para consultar este pedido");
    }

    private boolean esDelCliente(Pedido pedido, String correo) {
        return esMismoCorreo(pedido.getClienteUsuario(), correo) || esMismoCorreo(pedido.getCorreo(), correo);
    }

    private boolean esMismoCorreo(String valor, String correo) {
        return valor != null && correo != null
                && valor.trim().toLowerCase(Locale.ROOT).equals(correo.trim().toLowerCase(Locale.ROOT));
    }

    private boolean esVacio(String valor) {
        return valor == null || valor.isBlank();
    }

    private String obtenerRol(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Debes iniciar sesión");
        }
        return authentication.getAuthorities().stream()
                .map(authority -> authority.getAuthority())
                .filter(authority -> authority.startsWith("ROLE_"))
                .map(authority -> authority.substring(5))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Rol no reconocido"));
    }

    private void exigirAdministrador(Authentication authentication) {
        if (!obtenerRol(authentication).equals("ADMINISTRADOR")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Solo el administrador puede realizar esta acción");
        }
    }
}
