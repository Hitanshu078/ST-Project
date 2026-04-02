package com.example.SEHRA.dto.Admin.revokeCoordinator;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RevokeAccountRequestDTO {

    @NotNull(message = "User ID cannot be null")
    private UUID userId;
}
