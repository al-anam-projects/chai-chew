
package org.example.backend.Config;

import org.example.backend.auth.filter.JwtFilter;
import org.example.backend.auth.service.UserDetailService;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;

import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;

import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final UserDetailService userDetailService;
    private final JwtFilter jwtFilter;

    public SecurityConfig(
            UserDetailService userDetailService,
            JwtFilter jwtFilter
    ) {
        this.userDetailService = userDetailService;
        this.jwtFilter = jwtFilter;
    }

    // =========================================
    // PASSWORD ENCODER
    // =========================================

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // =========================================
    // CORS CONFIGURATION
    // =========================================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration config = new CorsConfiguration();

        // FRONTEND ALLOWED ORIGINS

        config.setAllowedOrigins(List.of(
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "https://chai-chew-nine.vercel.app"
        ));

        // ALLOWED HTTP METHODS

        config.setAllowedMethods(List.of(
                "GET",
                "POST",
                "PUT",
                "PATCH",
                "DELETE",
                "OPTIONS"
        ));

        // ALLOWED REQUEST HEADERS

        config.setAllowedHeaders(List.of(
                "*"
        ));

        // EXPOSED RESPONSE HEADERS

        config.setExposedHeaders(List.of(
                "Authorization"
        ));

        // JWT / COOKIE CREDENTIAL SUPPORT

        config.setAllowCredentials(true);

        // CACHE PREFLIGHT RESPONSE FOR 1 HOUR

        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", config);

        return source;
    }

    // =========================================
    // SECURITY FILTER CHAIN
    // =========================================

    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http
    ) throws Exception {

        http

                // CORS

                .cors(cors ->
                        cors.configurationSource(
                                corsConfigurationSource()
                        )
                )

                // CSRF

                .csrf(AbstractHttpConfigurer::disable)

                // AUTHORIZATION

                .authorizeHttpRequests(auth -> auth

                        // BROWSER PREFLIGHT REQUESTS

                        .requestMatchers(
                                HttpMethod.OPTIONS,
                                "/**"
                        ).permitAll()

                        // ERROR ENDPOINT

                        .requestMatchers(
                                "/error"
                        ).permitAll()

                        // PUBLIC ADMIN AUTHENTICATION

                        .requestMatchers(
                                "/api/tea-shop/auth/login",
                                "/api/tea-shop/auth/pin-auth"
                        ).permitAll()

                        // PUBLIC CUSTOMER AUTHENTICATION

                        .requestMatchers(
                                "/api/tea-shop/customer/auth/login"
                        ).permitAll()

                        // PUBLIC GUEST ORDER CREATION

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/tea-shop/public/orders"
                        ).permitAll()

                        // PUBLIC CUSTOMER MENU AND TRACKING

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/tea-shop/public/**"
                        ).permitAll()

                        // ALL REMAINING ENDPOINTS REQUIRE AUTHENTICATION

                        .anyRequest().authenticated()
                )

                // STATELESS JWT AUTHENTICATION

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                );

        // =====================================
        // JWT FILTER
        // =====================================

        http.addFilterBefore(
                jwtFilter,
                UsernamePasswordAuthenticationFilter.class
        );

        return http.build();
    }

    // =========================================
    // AUTHENTICATION MANAGER
    // =========================================

    @Bean
    public AuthenticationManager authenticationManager() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailService);

        provider.setPasswordEncoder(passwordEncoder());

        return new ProviderManager(provider);
    }
}
