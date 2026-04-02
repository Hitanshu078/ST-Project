package com.example.SEHRA.dto.Admin.getAllCoordinators;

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
public class CoordinatorSummaryDTO {

    private UUID userId;
    private UUID coordinatorId;
    private String name;
    private String email;
    private Boolean accessEnabled;
    private LocalDateTime createdAt;
}
