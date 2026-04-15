package com.example.SEHRA.dto.Admin.getAuditLogs;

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
public class AuditLogDTO {

    private UUID id;
    private UUID proposalId;
    private String proposalTitle;
    private String action;
    private UUID performedBy;
    private String performedByName;
    private UserRole role;
    private LocalDateTime timestamp;
    private String metadata;
}
