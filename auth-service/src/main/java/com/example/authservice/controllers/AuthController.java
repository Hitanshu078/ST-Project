package com.example.authservice.controllers;

import com.example.authservice.constants.AuthEndpoints;
import com.example.authservice.dto.AuthResponseDTO;
import com.example.authservice.dto.LoginRequestDTO;
import com.example.authservice.dto.SignupRequestDTO;

import com.example.authservice.services.JwtService;
import com.example.authservice.services.AuthService;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;

@RestController
@RequestMapping(AuthEndpoints.BASE_URL)
public class AuthController {

    private final JwtService jwtService;
    private final AuthService authService;

    public AuthController(JwtService jwtService, AuthService authService) {
        this.jwtService = jwtService;
        this.authService = authService;
    }

    /** POST /auth/signup */
    @PostMapping(AuthEndpoints.SIGNUP)
    public ResponseEntity<AuthResponseDTO> signup(
            @RequestBody @Valid SignupRequestDTO request,
            HttpServletResponse response) {

        AuthResponseDTO authResponse = authService.signup(request);

        if (authResponse.getToken() != null && !authResponse.getToken().isBlank()) {
            jwtService.addTokenToCookie(response, authResponse.getToken());
        } else {
            jwtService.clearTokenCookie(response);
        }

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(authResponse);
    }

    /** POST /auth/login */
    @PostMapping(AuthEndpoints.LOGIN)
    public ResponseEntity<AuthResponseDTO> login(
            @RequestBody @Valid LoginRequestDTO request,
            HttpServletResponse response) {

        AuthResponseDTO authResponse = authService.login(request);
        jwtService.addTokenToCookie(response, authResponse.getToken());
        return ResponseEntity.ok(authResponse);
    }

    /** GET /auth/me */
    @GetMapping(AuthEndpoints.ME)
    public ResponseEntity<AuthResponseDTO> getMe(HttpServletRequest request) {
        String token = jwtService.extractTokenFromCookie(request);
        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        try {
            AuthResponseDTO authResponse = authService.getMe(token);
            return ResponseEntity.ok(authResponse);
        } catch (RuntimeException e) {
            String message = e.getMessage() != null ? e.getMessage().toLowerCase() : "";
            if (message.contains("disabled")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    /** POST /auth/logout */
    @PostMapping(AuthEndpoints.LOGOUT)
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        jwtService.clearTokenCookie(response);
        return ResponseEntity.ok().build();
    }

    // Helper methods for cookie handling
}
