package com.example.SEHRA.dto.Admin.getAllPIs;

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
public class PISummaryDTO {

    private UUID userId;
    private UUID piId;
    private String name;
    private String email;
    private Boolean accessEnabled;
    private LocalDateTime createdAt;
}
