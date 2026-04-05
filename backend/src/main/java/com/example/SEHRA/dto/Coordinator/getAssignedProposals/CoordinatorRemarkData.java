package com.example.SEHRA.dto.Coordinator.getAssignedProposals;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CoordinatorRemarkData {
    private Integer version;
    private String stage; // REVISION_STAGE or DECISION_STAGE
    private String decision;
    private String remarks;
    private String createdAt;
}
