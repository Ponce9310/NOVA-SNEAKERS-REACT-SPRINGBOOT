
package com.nova.backend.auth.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nova.backend.auth.dto.ActualizarPerfilRequest;
import com.nova.backend.auth.dto.CambiarPasswordRequest;
import com.nova.backend.auth.dto.LoginRequest;
import com.nova.backend.auth.dto.LoginResponse;
import com.nova.backend.auth.dto.PerfilResponse;
import com.nova.backend.auth.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "Autenticación", description = "Inicio de sesión con JWT, renovación del token y gestión del perfil propio.")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @Operation(summary = "Iniciar sesión", description = "Público. Devuelve el token JWT (dura 8 horas), el id, el nombre, el correo y el rol. Error 401 si los datos son incorrectos.")
    @PostMapping("/login")
    public ResponseEntity<?> iniciarSesion(
            @RequestBody LoginRequest solicitud) {

        try {
            LoginResponse respuesta =
                    authService.iniciarSesion(solicitud);

            return ResponseEntity.ok(respuesta);

        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(e.getMessage());
        }
    }

    @Operation(summary = "Ver quién es el dueño del token", description = "Cualquier usuario con sesión.")
    @GetMapping("/perfil")
    public ResponseEntity<?> obtenerPerfil(
            Authentication autenticacion) {

        return ResponseEntity.ok(
                Map.of(
                        "correo", autenticacion.getName(),
                        "autenticado", autenticacion.isAuthenticated(),
                        "roles", autenticacion.getAuthorities()
                )
        );
    }
    // RENOVAR: devuelve un token nuevo a quien ya tiene uno válido (todavía no vencido)
    @Operation(summary = "Renovar el token JWT", description = "Cualquier usuario con un token válido (aún no vencido) recibe uno nuevo. El rol se vuelve a leer de la base de datos. Si la cuenta ya no existe, 401.")
    @PostMapping("/refresh")
    public ResponseEntity<LoginResponse> renovarToken(Authentication autenticacion) {
        return ResponseEntity.ok(authService.renovarToken(autenticacion.getName()));
    }

    // PERFIL PROPIO: cambiar mi nombre
    @Operation(summary = "Cambiar mi nombre", description = "Cualquier usuario con sesión modifica su propio nombre.")
    @PutMapping("/perfil")
    public ResponseEntity<PerfilResponse> actualizarPerfil(
            Authentication autenticacion,
            @RequestBody ActualizarPerfilRequest solicitud) {

        return ResponseEntity.ok(PerfilResponse.from(
                authService.actualizarPerfil(autenticacion.getName(), solicitud.nombre())));
    }

    // PERFIL PROPIO: cambiar mi contraseña
    @Operation(summary = "Cambiar mi contraseña", description = "Cualquier usuario con sesión. Exige la contraseña actual; la nueva debe tener al menos 8 caracteres y ser distinta. 400 si la actual no coincide.")
    @PutMapping("/password")
    public ResponseEntity<Void> cambiarPassword(
            Authentication autenticacion,
            @RequestBody CambiarPasswordRequest solicitud) {

        authService.cambiarPassword(
                autenticacion.getName(), solicitud.passwordActual(), solicitud.passwordNueva());

        return ResponseEntity.noContent().build();
    }
}
