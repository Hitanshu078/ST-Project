package com.example.SEHRA.security;

import com.example.SEHRA.entities.UserRole;
import com.example.SEHRA.entities.User;
import com.example.SEHRA.repositories.UserRepository;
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
    private final UserRepository userRepository;

    public JwtAuthFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        // 1. Extract token from Cookie or Authorization header
        String token = null;

        // Try Cookie first
        if (request.getCookies() != null) {
            for (jakarta.servlet.http.Cookie cookie : request.getCookies()) {
                if ("jwt_token".equals(cookie.getName())) {
                    token = cookie.getValue();
                    break;
                }
            }
        }

        // 2. If no token present — pass through
        if (token == null) {
            filterChain.doFilter(request, response);
            return;
        }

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

        User user = userRepository.findById(userId).orElse(null);
        if (user == null || !Boolean.TRUE.equals(user.getAccessEnabled())) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\": \"Account is disabled\"}");
            return;
        }

        // 6. Build Spring Security Authentication object
        // - Principal = userId (who is this user)
        // - Authority = "ROLE_COORDINATOR" etc (what they can do)
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + role.name());

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                userId, // principal
                null, // credentials (not needed, JWT already verified)
                List.of(authority));

        // 7. Store in SecurityContext for this request's thread
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // 8. Continue to next filter / controller
        filterChain.doFilter(request, response);
    }
}
