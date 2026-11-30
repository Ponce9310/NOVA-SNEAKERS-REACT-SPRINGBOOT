
package com.nova.backend.usuarios.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.nova.backend.usuarios.dto.ActualizarUsuarioRequest;
import com.nova.backend.usuarios.dto.CrearUsuarioRequest;
import com.nova.backend.usuarios.dto.RegistroUsuarioRequest;
import com.nova.backend.usuarios.dto.UsuarioResponse;
import com.nova.backend.usuarios.model.Usuario;
import com.nova.backend.usuarios.service.UsuarioService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Usuarios", description = "Cuentas de usuario. El registro es público (siempre crea un cliente); el resto es solo del administrador.")
@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    // REGISTRAR: siempre crea un cliente.
    @Operation(summary = "Registro público", description = "Público. Siempre crea un usuario con rol CLIENTE (el rol no se puede elegir). La contraseña debe tener al menos 8 caracteres.")
    @PostMapping("/registro")
    public ResponseEntity<UsuarioResponse> registrar(
            @Valid @RequestBody RegistroUsuarioRequest request) {

        Usuario usuario = usuarioService.registrarUsuario(
                request.nombre(),
                request.correo(),
                request.password()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(convertirRespuesta(usuario));
    }

    // CREAR USUARIO CON ROL.
    @Operation(summary = "Crear un usuario con rol", description = "Solo ADMINISTRADOR. Crea el usuario con el rol indicado (CLIENTE, VENDEDOR o ADMINISTRADOR) y su perfil.")
    @PostMapping
    public ResponseEntity<UsuarioResponse> crear(
            @Valid @RequestBody CrearUsuarioRequest request) {

        Usuario usuario = usuarioService.crearConPerfil(
                request.nombre(),
                request.apellido(),
                request.correo(),
                request.password(),
                request.rol()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(convertirRespuesta(usuario));
    }

    // LISTAR USUARIOS.
    @Operation(summary = "Listar usuarios", description = "Solo ADMINISTRADOR.")
    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> listar() {

        List<UsuarioResponse> usuarios = usuarioService.listarUsuarios()
                .stream()
                .map(this::convertirRespuesta)
                .toList();

        return ResponseEntity.ok(usuarios);
    }

    // BUSCAR USUARIO POR ID.
    @Operation(summary = "Obtener un usuario por id", description = "Solo ADMINISTRADOR.")
    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> buscar(
            @PathVariable Long id) {

        Usuario usuario = usuarioService.buscarUsuario(id);

        return ResponseEntity.ok(convertirRespuesta(usuario));
    }

    // ACTUALIZAR USUARIO.
    @Operation(summary = "Actualizar nombre, correo y rol", description = "Solo ADMINISTRADOR. Si cambia el rol, su perfil se reemplaza por el del nuevo rol. Un administrador no puede cambiar su propio rol (409).")
    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody ActualizarUsuarioRequest request,
            Authentication authentication) {

        Usuario usuario = usuarioService.actualizarUsuario(
                id,
                request.nombre(),
                request.correo(),
                request.rol(),
                authentication
        );

        return ResponseEntity.ok(convertirRespuesta(usuario));
    }

    // ELIMINAR USUARIO.
    @Operation(summary = "Eliminar un usuario", description = "Solo ADMINISTRADOR. También elimina su perfil. Un administrador no puede eliminar su propia cuenta (409).")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id,
            Authentication authentication) {

        usuarioService.eliminarUsuario(id, authentication);

        return ResponseEntity.noContent().build();
    }

    // CONVERTIR USUARIO A RESPUESTA.
    private UsuarioResponse convertirRespuesta(Usuario usuario) {

        String apellido = usuarioService.obtenerApellido(usuario);

        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNombre(),
                apellido,
                usuario.getCorreo(),
                usuario.getRol()
        );
    }
}
