package com.example.SEHRA.dto.Pec.viewAssignedProposals;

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
public class AssignedProposalDetailsData {
    private UUID assignmentId;
    private UUID proposalId;
    private UUID pecMemberId;
    private LocalDateTime assignedAt;
}
