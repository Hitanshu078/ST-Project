package com.example.SEHRA.dto.Coordinator;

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
public class AssignedProposalDTO {
    private UUID assignmentId;
    private UUID proposalId;
    private UUID coordinatorId;
    private LocalDateTime assignedAt;
}ProposalVersionDTO