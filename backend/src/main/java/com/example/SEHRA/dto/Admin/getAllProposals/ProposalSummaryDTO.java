package com.example.SEHRA.dto.Admin.getAllProposals;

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
public class ProposalSummaryDTO {

    private UUID proposalId;
    private String title;
    private String status;
    private int currentVersion;
    private String piName;
    private String coordinatorName;
    private LocalDateTime submittedAt;
}
