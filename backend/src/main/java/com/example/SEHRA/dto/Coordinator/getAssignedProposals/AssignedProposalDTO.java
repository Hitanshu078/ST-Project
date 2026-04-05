package com.example.SEHRA.dto.Coordinator.getAssignedProposals;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;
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
    private String title;
    private String abstractText;
    private String status;
    private Integer currentVersion;
    private List<UUID> assignedPecMemberIds;
    private List<PecFeedbackData> pecFeedbacks;
    private List<CoordinatorRemarkData> coordinatorRemarks;
    private LocalDateTime assignedAt;
}