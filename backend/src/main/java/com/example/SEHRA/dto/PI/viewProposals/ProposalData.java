package com.example.SEHRA.dto.PI.viewProposals;

import lombok.*;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProposalData {

    private UUID proposalId;
    private Integer currentVersion;
    private String title;
    private String status;
    private String createdAt;
    private String latestCoordinatorRemark;
}
