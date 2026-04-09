package com.SEHRA.notification.Security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
public class InternalApiKeyFilter extends OncePerRequestFilter {

    @Value("${internal.api.key}")
    private String internalApiKey;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        // Only enforce this for POST requests (Internal Notification Creation)
        if ("POST".equalsIgnoreCase(request.getMethod()) && "/api/notifications".equals(request.getRequestURI())) {
            String requestApiKey = request.getHeader("X-Internal-App-ID");

            System.out.println("Processing internal notification request. Key received: " + requestApiKey);

            if (internalApiKey == null || !internalApiKey.equals(requestApiKey)) {
                System.out.println("Handshake FAILED! Mismatched API Key. Expected: " + internalApiKey);
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.setContentType("application/json");
                response.getWriter().write("{\"error\": \"Forbidden: Invalid or missing Internal API Key\"}");
                return;
            }

            // Set system authentication context
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    "INTERNAL_SYSTEM", null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_SYSTEM")));
            SecurityContextHolder.getContext().setAuthentication(auth);

            System.out.println("Handshake SUCCESS! Internal request authorized.");
        }

        filterChain.doFilter(request, response);
    }
}

