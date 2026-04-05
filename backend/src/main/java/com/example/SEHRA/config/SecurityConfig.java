package com.example.SEHRA.config;

import com.example.SEHRA.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            // 1. Enable CORS with our custom configuration defined below
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            
            // 2. Disable CSRF as we are using JWTs (stateless authentication)
            .csrf(csrf -> csrf.disable())
            
            // 3. Configure endpoint authorization rules
            .authorizeHttpRequests(auth -> auth
                // Allow public access to auth-related endpoints (if any exist in this backend layer)
                // .requestMatchers("/api/auth/**").permitAll()
                
                // Secure PI endpoints (Requires ROLE_PI)
                .requestMatchers("/api/pi/**").hasRole("PI")
                
                // Secure Coordinator endpoints (Requires ROLE_COORDINATOR)
                .requestMatchers("/api/coordinator/**").hasRole("COORDINATOR")
                
                // Secure PEC endpoints (Requires ROLE_PEC)
                .requestMatchers("/api/pec/**").hasRole("PEC")

                // Secure Admin endpoints (Requires ROLE_ADMIN)
                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                // Require authentication for anything else
                .anyRequest().authenticated()
            )
            // 4. Register our custom JWT filter BEFORE the standard Spring authentication filter
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
            
            // 5. Disable X-Frame-Options to allow DTA PDF previews in iframes
            .headers(headers -> headers.frameOptions(frameOptions -> frameOptions.disable()));

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        // Use allowedOriginPatterns instead of allowedOrigins when allowCredentials is true
        configuration.setAllowedOriginPatterns(List.of("*")); 
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration); 
        return source;
    }
}
