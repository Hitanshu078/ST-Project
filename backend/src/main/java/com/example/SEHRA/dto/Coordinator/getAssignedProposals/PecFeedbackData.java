package com.example.SEHRA.dto.Coordinator.getAssignedProposals;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PecFeedbackData {
    private UUID pecMemberId;
    private String pecMemberName;
    private String decision; // "APPROVE", "REJECT", or null if pending
    private String remarks;
}
