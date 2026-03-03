package com.example.authservice.controllers;

import com.example.authservice.constants.AuthEndpoints;
import com.example.authservice.dto.AuthResponseDTO;
import com.example.authservice.dto.LoginRequestDTO;
import com.example.authservice.dto.SignupRequestDTO;
import com.example.authservice.services.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping(AuthEndpoints.BASE_URL)
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /** POST /auth/signup */
    @PostMapping(AuthEndpoints.SIGNUP)
    public ResponseEntity<AuthResponseDTO> signup(
            @RequestBody @Valid SignupRequestDTO request) {
        
        AuthResponseDTO response = authService.signup(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    
    }

    /** POST /auth/login */
    @PostMapping(AuthEndpoints.LOGIN)
    public ResponseEntity<AuthResponseDTO> login(
            @RequestBody @Valid LoginRequestDTO request) {
        
        AuthResponseDTO response = authService.login(request);
        return ResponseEntity.ok(response);
    
    }
}
