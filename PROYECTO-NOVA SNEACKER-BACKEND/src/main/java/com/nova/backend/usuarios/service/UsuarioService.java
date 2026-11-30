
package com.nova.backend.usuarios.service;

import com.nova.backend.administradores.model.Administrador;
import com.nova.backend.administradores.repository.AdministradorRepository;
import com.nova.backend.clientes.model.Cliente;
import com.nova.backend.clientes.repository.ClienteRepository;
import com.nova.backend.usuarios.model.Usuario;
import com.nova.backend.usuarios.repository.UsuarioRepository;
import com.nova.backend.vendedores.model.Vendedor;
import com.nova.backend.vendedores.repository.VendedorRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@Service
public class UsuarioService {

    private static final Set<String> ROLES =
            Set.of("CLIENTE", "VENDEDOR", "ADMINISTRADOR");

    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final VendedorRepository vendedorRepository;
    private final AdministradorRepository administradorRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            ClienteRepository clienteRepository,
            VendedorRepository vendedorRepository,
            AdministradorRepository administradorRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.clienteRepository = clienteRepository;
        this.vendedorRepository = vendedorRepository;
        this.administradorRepository = administradorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // REGISTRO PÚBLICO: siempre crea un cliente.
    @Transactional
    public Usuario registrarUsuario(
            String nombre,
            String correo,
            String password) {

        return crearConPerfil(nombre, "", correo, password, "CLIENTE");
    }

    // CREAR USUARIO CON ROL.
    @Transactional
    public Usuario crearConPerfil(
            String nombre,
            String apellido,
            String correo,
            String password,
            String rol) {

        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio");
        }

        if (correo == null || correo.isBlank()) {
            throw new IllegalArgumentException("El correo es obligatorio");
        }

        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException("La contraseña es obligatoria");
        }

        String correoNormalizado = correo.trim().toLowerCase();

        if (usuarioRepository.existsByCorreo(correoNormalizado)) {
            throw new IllegalArgumentException("El correo ya está registrado");
        }

        String rolNormalizado = normalizarRol(rol);

        Usuario usuario = new Usuario();

        usuario.setNombre(nombre.trim());
        usuario.setCorreo(correoNormalizado);
        usuario.setPassword(passwordEncoder.encode(password));
        usuario.setRol(rolNormalizado);

        usuario = usuarioRepository.save(usuario);

        crearPerfil(
                usuario,
                apellido == null ? "" : apellido.trim()
        );

        return usuario;
    }

    // LISTAR TODOS LOS USUARIOS.
    @Transactional(readOnly = true)
    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    // BUSCAR USUARIO POR ID.
    @Transactional(readOnly = true)
    public Usuario buscarUsuario(Long id) {

        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario no encontrado"
                ));
    }

    // RECUPERAR EL APELLIDO DESDE EL PERFIL CORRESPONDIENTE.
    @Transactional(readOnly = true)
    public String obtenerApellido(Usuario usuario) {

        if (usuario.getRol() == null) {
            return "";
        }

        switch (usuario.getRol()) {
            case "CLIENTE":
                return clienteRepository.findByUsuarioId(usuario.getId())
                        .map(Cliente::getApellido)
                        .orElse("");

            case "VENDEDOR":
                return vendedorRepository.findByUsuarioId(usuario.getId())
                        .map(Vendedor::getApellido)
                        .orElse("");

            case "ADMINISTRADOR":
                return administradorRepository.findByUsuarioId(usuario.getId())
                        .map(Administrador::getApellido)
                        .orElse("");

            default:
                return "";
        }
    }

    // ACTUALIZAR USUARIO.
    @Transactional
    public Usuario actualizarUsuario(
            Long id,
            String nombre,
            String correo,
            String rol,
            Authentication authentication) {

        Usuario usuario = buscarUsuario(id);

        boolean esElMismoAdministrador =
                usuario.getCorreo().equalsIgnoreCase(authentication.getName());

        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio");
        }

        if (correo == null || correo.isBlank()) {
            throw new IllegalArgumentException("El correo es obligatorio");
        }

        String correoNormalizado = correo.trim().toLowerCase();

        if (!usuario.getCorreo().equalsIgnoreCase(correoNormalizado)
                && usuarioRepository.existsByCorreo(correoNormalizado)) {

            throw new IllegalArgumentException("El correo ya está registrado");
        }

        if (rol != null && !rol.isBlank()) {

            String rolNormalizado = normalizarRol(rol);

            if (!rolNormalizado.equals(usuario.getRol())) {

                if (esElMismoAdministrador) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "No puedes cambiar tu propio rol"
                    );
                }

                // Recuperar el apellido antes de eliminar el perfil anterior.
                String apellidoActual = obtenerApellido(usuario);

                eliminarPerfil(usuario.getId());

                usuario.setRol(rolNormalizado);

                // Crear el nuevo perfil conservando el apellido.
                crearPerfil(usuario, apellidoActual);
            }
        }

        usuario.setNombre(nombre.trim());
        usuario.setCorreo(correoNormalizado);

        return usuarioRepository.save(usuario);
    }

    // ELIMINAR USUARIO.
    @Transactional
    public void eliminarUsuario(
            Long id,
            Authentication authentication) {

        Usuario usuario = buscarUsuario(id);

        if (usuario.getCorreo().equalsIgnoreCase(authentication.getName())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No puedes eliminar tu propia cuenta"
            );
        }

        eliminarPerfil(id);

        usuarioRepository.delete(usuario);
    }

    private String normalizarRol(String rol) {

        String rolNormalizado =
                rol == null ? "" : rol.trim().toUpperCase();

        if (!ROLES.contains(rolNormalizado)) {
            throw new IllegalArgumentException(
                    "El rol debe ser CLIENTE, VENDEDOR o ADMINISTRADOR"
            );
        }

        return rolNormalizado;
    }

    // CREAR EL PERFIL SEGÚN EL ROL.
    private void crearPerfil(Usuario usuario, String apellido) {

        if (usuario.getRol().equals("CLIENTE")) {

            Cliente perfil = new Cliente();
            perfil.setNombre(usuario.getNombre());
            perfil.setApellido(apellido);
            perfil.setUsuarioId(usuario.getId());

            clienteRepository.save(perfil);

        } else if (usuario.getRol().equals("VENDEDOR")) {

            Vendedor perfil = new Vendedor();
            perfil.setNombre(usuario.getNombre());
            perfil.setApellido(apellido);
            perfil.setUsuarioId(usuario.getId());

            vendedorRepository.save(perfil);

        } else {

            Administrador perfil = new Administrador();
            perfil.setNombre(usuario.getNombre());
            perfil.setApellido(apellido);
            perfil.setUsuarioId(usuario.getId());

            administradorRepository.save(perfil);
        }
    }

    // ELIMINAR EL PERFIL ANTERIOR.
    private void eliminarPerfil(Long usuarioId) {

        clienteRepository.findByUsuarioId(usuarioId)
                .ifPresent(clienteRepository::delete);

        vendedorRepository.findByUsuarioId(usuarioId)
                .ifPresent(vendedorRepository::delete);

        administradorRepository.findByUsuarioId(usuarioId)
                .ifPresent(administradorRepository::delete);
    }
}
