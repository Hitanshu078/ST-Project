package com.SEHRA.notification.Security;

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

        // 0. If already authenticated (e.g., via Internal API Key), skip JWT processing
        if (SecurityContextHolder.getContext().getAuthentication() != null) {
            filterChain.doFilter(request, response);
            return;
        }

        // 1. Extract token from Cookie or Authorization header
        String token = null;

        // Try Cookie first (to match the system's cookie-based auth)
        if (request.getCookies() != null) {
            for (jakarta.servlet.http.Cookie cookie : request.getCookies()) {
                if ("jwt_token".equals(cookie.getName())) {
                    token = cookie.getValue();
                    break;
                }
            }
        }

        // Try Authorization header if cookie not found
        if (token == null) {
            String authHeader = request.getHeader("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                token = authHeader.substring(7);
            }
        }

        // 2. If no token present — pass through
        if (token == null) {
            filterChain.doFilter(request, response);
            return;
        }

        // 3. Validate token
        if (!jwtService.validateToken(token)) {
            // If token is present but invalid, return UNAUTHORIZED
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\": \"Invalid or expired token\"}");
            return;
        }

        // 4. Extract userId and role from token
        UUID userId = jwtService.extractUserId(token);
        String role = jwtService.extractRole(token);

        // 5. Build Spring Security Authentication object
        // Principal = userId, Authority = ROLE_X
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + role);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                userId, // principal
                null, // credentials
                List.of(authority));

        // 6. Store in SecurityContext for this request
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // 7. Continue to next filter
        filterChain.doFilter(request, response);
    }
}
