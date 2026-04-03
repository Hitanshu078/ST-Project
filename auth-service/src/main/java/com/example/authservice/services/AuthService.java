package com.example.authservice.services;

import com.example.authservice.dto.AuthResponseDTO;
import com.example.authservice.dto.LoginRequestDTO;
import com.example.authservice.dto.SignupRequestDTO;
import com.example.authservice.entities.*;
import com.example.authservice.repositories.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PIRepository piRepository;
    private final CoordinatorRepository coordinatorRepository;
    private final PecMemberRepository pecMemberRepository;
    private final AdminRepository adminRepository;
    private final PasswordService passwordService;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PIRepository piRepository,
            CoordinatorRepository coordinatorRepository,
            PecMemberRepository pecMemberRepository,
            AdminRepository adminRepository,
            PasswordService passwordService,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.piRepository = piRepository;
        this.coordinatorRepository = coordinatorRepository;
        this.pecMemberRepository = pecMemberRepository;
        this.adminRepository = adminRepository;
        this.passwordService = passwordService;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponseDTO signup(SignupRequestDTO request) {

        // 1. Check duplicate email
        if (userRepository.existsByEmail(request.getEmail().trim().toLowerCase())) {
            throw new RuntimeException("Email already in use");
        }

        // 2. Hash password
        String hashedPassword = passwordService.hashPassword(request.getPassword());

        // 3. Save user
        User user = User.builder()
                .email(request.getEmail().trim().toLowerCase())
                .passwordHash(hashedPassword)
                .role(request.getRole())
                .accessEnabled(isSignupAccessEnabled(request.getRole()))
                .build();
        user = userRepository.save(user);

        // 4. Save role-specific profile
        UUID userId = user.getId();
        String name = request.getName().trim();

        switch (request.getRole()) {
            case PI -> piRepository.save(
                    PI.builder()
                            .id(userId)
                            .userId(userId)
                            .name(name)
                            .build());
            case COORDINATOR -> coordinatorRepository.save(
                    Coordinator.builder()
                            .id(userId)
                            .userId(userId)
                            .name(name)
                            .build());
            case PEC -> {
                if (request.getExpertiseArea() == null || request.getExpertiseArea().isBlank()) {
                    throw new RuntimeException("Expertise area is required for PEC members");
                }
                pecMemberRepository.save(
                        PecMember.builder()
                                .id(userId)
                                .userId(userId)
                                .name(name)
                                .expertiseArea(request.getExpertiseArea().trim())
                                .build());
            }
            case ADMIN -> adminRepository.save(
                    Admin.builder()
                            .id(userId)
                            .userId(userId)
                            .name(name)
                            .build());
        }

        // 5. Generate token only for enabled accounts.
        String token = null;
        if (Boolean.TRUE.equals(user.getAccessEnabled())) {
            token = jwtService.generateToken(user);
        }

        // 6. Return response
        return AuthResponseDTO.builder()
                .token(token)
                .userId(userId)
                .role(user.getRole())
                .name(name)
                .build();
    }

    public AuthResponseDTO login(LoginRequestDTO request) {

        // 1. Find user by email
        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        // 2. Check account enabled
        if (!Boolean.TRUE.equals(user.getAccessEnabled())) {
            throw new RuntimeException("Account is disabled. Contact administrator.");
        }

        // 3. Verify password
        if (!passwordService.verifyPassword(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("Invalid email or password");
        }

        // 4. Generate token
        String token = jwtService.generateToken(user);

        // 5. Return response (need name — fetch from role table)
        String name = getNameByRole(user);

        return AuthResponseDTO.builder()
                .token(token)
                .userId(user.getId())
                .role(user.getRole())
                .name(name)
                .build();
    }

    public AuthResponseDTO getMe(String token) {
        if (!jwtService.validateToken(token)) {
            throw new RuntimeException("Invalid token");
        }

        UUID userId = UUID.fromString(jwtService.extractUserId(token));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!Boolean.TRUE.equals(user.getAccessEnabled())) {
            throw new RuntimeException("Account is disabled");
        }

        String name = getNameByRole(user);

        return AuthResponseDTO.builder()
                .token(token)
                .userId(user.getId())
                .role(user.getRole())
                .name(name)
                .build();
    }

    private String getNameByRole(User user) {
        UUID userId = user.getId();
        String name = "Unknown";

        if (user.getRole() == UserRole.PI) {
            PI pi = piRepository.findById(userId).orElse(null);
            if (pi != null) {
                name = pi.getName();
            }

        } else if (user.getRole() == UserRole.COORDINATOR) {
            Coordinator coordinator = coordinatorRepository.findById(userId).orElse(null);
            if (coordinator != null) {
                name = coordinator.getName();
            }
        }

        else if (user.getRole() == UserRole.PEC) {
            PecMember pecMember = pecMemberRepository.findById(userId).orElse(null);
            if (pecMember != null) {
                name = pecMember.getName();
            }

        } else if (user.getRole() == UserRole.ADMIN) {
            Admin admin = adminRepository.findById(userId).orElse(null);
            if (admin != null) {
                name = admin.getName();
            }
        }

        return name;
    }

    private Boolean isSignupAccessEnabled(UserRole role) {
        return role == UserRole.ADMIN;
    }

}
