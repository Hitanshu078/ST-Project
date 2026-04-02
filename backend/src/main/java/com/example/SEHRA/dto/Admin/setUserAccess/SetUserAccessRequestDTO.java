package com.example.SEHRA.dto.Admin.setUserAccess;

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
public class SetUserAccessRequestDTO {

    @NotNull(message = "User ID cannot be null")
    private UUID userId;

    @NotNull(message = "accessEnabled cannot be null")
    private Boolean accessEnabled;
}
