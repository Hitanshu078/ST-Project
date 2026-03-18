package com.example.SEHRA.dto.Pec.getProposalDetails;

import com.example.SEHRA.entities.ProposalStatus;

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
public class getProposalDetailsResponse {
    private UUID proposalId;
    private UUID piId;
    private Integer currentVersion;
    private String title;
    private String abstractText;
    private ProposalStatus status;
    private LocalDateTime createdAt; // From Proposals entity
    private LocalDateTime updatedAt; // From ProposalVersions entity
}
