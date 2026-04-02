package com.example.SEHRA.dto.Admin.getAllUsers;

import com.example.SEHRA.entities.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserSummaryDTO {

    private UUID userId;
    private String name;
    private String email;
    private UserRole role;
    private Boolean accessEnabled;
    private LocalDateTime createdAt;
}
