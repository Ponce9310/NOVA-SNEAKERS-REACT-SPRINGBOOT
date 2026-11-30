
package com.nova.backend.auth.service;

import com.nova.backend.auth.dto.LoginRequest;
import com.nova.backend.auth.dto.LoginResponse;
import com.nova.backend.usuarios.model.Usuario;
import com.nova.backend.usuarios.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public LoginResponse iniciarSesion(LoginRequest solicitud) {

        if (solicitud.getCorreo() == null
                || solicitud.getCorreo().isBlank()
                || solicitud.getPassword() == null
                || solicitud.getPassword().isBlank()) {
            throw new IllegalArgumentException(
                    "El correo y la contraseña son obligatorios");
        }

        Usuario usuario = usuarioRepository
                .findByCorreo(solicitud.getCorreo().trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Correo o contraseña incorrectos"));

        if (!passwordEncoder.matches(
                solicitud.getPassword(),
                usuario.getPassword())) {
            throw new IllegalArgumentException(
                    "Correo o contraseña incorrectos");
        }

        return crearRespuesta(usuario);
    }

    // RENOVAR TOKEN: quien tiene un token válido recibe uno nuevo.
    // El rol se vuelve a leer de la base, así un cambio de rol o una cuenta eliminada se notan al renovar.
    public LoginResponse renovarToken(String correo) {
        Usuario usuario = buscarUsuarioDeSesion(correo);
        return crearRespuesta(usuario);
    }

    // PERFIL PROPIO: el usuario cambia su nombre
    @Transactional
    public Usuario actualizarPerfil(String correo, String nombre) {
        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio");
        }
        Usuario usuario = buscarUsuarioDeSesion(correo);
        usuario.setNombre(nombre.trim());
        return usuarioRepository.save(usuario);
    }

    // PERFIL PROPIO: el usuario cambia su contraseña confirmando la actual
    @Transactional
    public void cambiarPassword(String correo, String passwordActual, String passwordNueva) {
        Usuario usuario = buscarUsuarioDeSesion(correo);

        if (passwordActual == null || !passwordEncoder.matches(passwordActual, usuario.getPassword())) {
            throw new IllegalArgumentException("La contraseña actual no es correcta");
        }
        if (passwordNueva == null || passwordNueva.length() < 8) {
            throw new IllegalArgumentException("La nueva contraseña debe tener al menos 8 caracteres");
        }
        if (passwordNueva.equals(passwordActual)) {
            throw new IllegalArgumentException("La nueva contraseña debe ser distinta de la actual");
        }

        usuario.setPassword(passwordEncoder.encode(passwordNueva));
        usuarioRepository.save(usuario);
    }

    private Usuario buscarUsuarioDeSesion(String correo) {
        return usuarioRepository.findByCorreo(correo.trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "La cuenta ya no existe"));
    }

    private LoginResponse crearRespuesta(Usuario usuario) {
        String token = jwtService.generarToken(
                usuario.getCorreo(),
                usuario.getRol());

        return new LoginResponse(
                token,
                usuario.getId(),
                usuario.getNombre(),
                usuario.getCorreo(),
                usuario.getRol());
    }
}
