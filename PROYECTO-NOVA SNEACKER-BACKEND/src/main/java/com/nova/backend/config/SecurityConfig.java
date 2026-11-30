package com.nova.backend.config;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.List;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:5173", "http://127.0.0.1:5173"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(false);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // El filtro JWT se ejecuta solamente dentro de Spring Security.
    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter> jwtFilterRegistration() {
        FilterRegistrationBean<JwtAuthenticationFilter> registration =
                new FilterRegistrationBean<>(jwtAuthenticationFilter);
        registration.setEnabled(false);
        return registration;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        AuthenticationEntryPoint unauthorized = new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED);
        AccessDeniedHandler forbidden = (request, response, exception) ->
                response.sendError(HttpStatus.FORBIDDEN.value());

        http
                .cors(cors -> {})
                .csrf(csrf -> csrf.disable())
                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable())
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint(unauthorized)
                        .accessDeniedHandler(forbidden))
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Swagger UI y su documentación OpenAPI (solo lectura; la API sigue protegida).
                        .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()

                        .requestMatchers(HttpMethod.POST,
                                "/api/usuarios/registro", "/api/auth/login").permitAll()
                        // Perfil propio, cambio de contraseña y renovación de token: cualquier usuario con sesión.
                        .requestMatchers("/api/auth/perfil", "/api/auth/password", "/api/auth/refresh").authenticated()

                        // El catálogo se puede ver sin iniciar sesión.
                        .requestMatchers(HttpMethod.GET, "/api/productos/**").permitAll()
                        // El vendedor solo puede ajustar el stock; el resto del catálogo es del administrador.
                        .requestMatchers(HttpMethod.PATCH, "/api/productos/*/stock")
                        .hasAnyRole("ADMINISTRADOR", "VENDEDOR")
                        .requestMatchers("/api/productos/**").hasRole("ADMINISTRADOR")

                        // Administración de cuentas y perfiles.
                        .requestMatchers("/api/usuarios/**", "/api/clientes/**",
                                "/api/vendedores/**", "/api/administradores/**")
                        .hasRole("ADMINISTRADOR")

                        // Los servicios comprueban qué pedidos puede ver o modificar cada usuario.
                        .requestMatchers("/api/pedidos/**").hasAnyRole(
                                "CLIENTE", "VENDEDOR", "ADMINISTRADOR")

                        .requestMatchers("/api/reportes/ventas-por-vendedor").hasRole("ADMINISTRADOR")
                        .requestMatchers("/api/reportes/**").hasAnyRole("ADMINISTRADOR", "VENDEDOR")
                        .anyRequest().authenticated())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
