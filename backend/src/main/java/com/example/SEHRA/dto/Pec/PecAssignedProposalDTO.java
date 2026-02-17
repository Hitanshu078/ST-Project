package com.example.SEHRA.dtos.Pec;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PecAssignedProposalDTO {
    private UUID assignmentId;
    private UUID proposalId;
    private UUID pecMemberId;
    private LocalDateTime assignedAt;
}
