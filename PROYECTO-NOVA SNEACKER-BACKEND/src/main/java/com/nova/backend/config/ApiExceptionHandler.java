package com.nova.backend.config;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;
import java.util.Map;

/** Todos los errores de la API responden con { timestamp, error } y el mensaje en español. */
@RestControllerAdvice
public class ApiExceptionHandler {

    // 400: datos inválidos lanzados desde los services
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> manejarArgumento(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(cuerpo(ex.getMessage()));
    }

    // 400: validaciones de los DTOs con @Valid (por ejemplo, contraseña muy corta)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> manejarValidacion(MethodArgumentNotValidException ex) {
        String mensaje = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getDefaultMessage())
                .findFirst()
                .orElse("Datos inválidos");
        return ResponseEntity.badRequest().body(cuerpo(mensaje));
    }

    // 403, 404, 409...: errores con estado propio (ResponseStatusException)
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> manejarEstado(ResponseStatusException ex) {
        String mensaje = ex.getReason() == null ? "No se pudo completar la acción" : ex.getReason();
        return ResponseEntity.status(ex.getStatusCode()).body(cuerpo(mensaje));
    }

    private Map<String, Object> cuerpo(String mensaje) {
        return Map.of("timestamp", Instant.now().toString(), "error", mensaje);
    }
}
