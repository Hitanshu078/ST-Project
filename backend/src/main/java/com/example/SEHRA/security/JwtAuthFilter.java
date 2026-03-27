package com.example.SEHRA.security;

import com.example.SEHRA.entities.UserRole;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    public JwtAuthFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        // 1. Read Authorization header
        String authHeader = request.getHeader("Authorization");

        // 2. If no token present — pass through (SecurityConfig will reject if endpoint is protected)
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        // 3. Extract token (remove "Bearer " prefix)
        String token = authHeader.substring(7);

///////////////////////FOR TESTING FRONTEND ENDPOINTS//////////////////////////
        // --- DEVELOPMENT BYPASS ---
        if ("test-pi-token".equals(token)) {
            UUID dummyUserId = UUID.fromString("11111111-1111-1111-1111-111111111111");
            SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_PI");
            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    dummyUserId, null, List.of(authority));
            SecurityContextHolder.getContext().setAuthentication(authentication);
            filterChain.doFilter(request, response);
            return;
        }

        if ("test-coordinator-token".equals(token)) {
            // Coordinator 1
            UUID dummyUserId = UUID.fromString("44444444-4444-4444-4444-444444444444");
            SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_COORDINATOR");
            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    dummyUserId, null, List.of(authority));
            SecurityContextHolder.getContext().setAuthentication(authentication);
            filterChain.doFilter(request, response);
            return;
        }

        if ("test-coordinator-2-token".equals(token)) {
            // Coordinator 2
            UUID dummyUserId = UUID.fromString("22222222-2222-2222-2222-222222222222");
            SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_COORDINATOR");
            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    dummyUserId, null, List.of(authority));
            SecurityContextHolder.getContext().setAuthentication(authentication);
            filterChain.doFilter(request, response);
            return;
        }

        if ("test-pec-token".equals(token)) {
            // Using a real PEC member UUID for testing
            UUID dummyUserId = UUID.fromString("4bb1b082-6f2c-4ed2-9b85-55f55f2c5168");
            SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_PEC");
            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    dummyUserId, null, List.of(authority));
            SecurityContextHolder.getContext().setAuthentication(authentication);
            filterChain.doFilter(request, response);
            return;
        }
        // --------------------------

        // 4. Validate token
        if (!jwtService.validateToken(token)) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\": \"Invalid or expired token\"}");
            return;
        }

        // 5. Extract userId and role from token
        UUID userId = jwtService.extractUserId(token);
        UserRole role = jwtService.extractRole(token);

        // 6. Build Spring Security Authentication object
        //    - Principal = userId (who is this user)
        //    - Authority = "ROLE_COORDINATOR" etc (what they can do)
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + role.name());

        UsernamePasswordAuthenticationToken authentication =
            new UsernamePasswordAuthenticationToken(
                userId,     // principal
                null,       // credentials (not needed, JWT already verified)
                List.of(authority)
            );

        // 7. Store in SecurityContext for this request's thread
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // 8. Continue to next filter / controller
        filterChain.doFilter(request, response);
    }
}
