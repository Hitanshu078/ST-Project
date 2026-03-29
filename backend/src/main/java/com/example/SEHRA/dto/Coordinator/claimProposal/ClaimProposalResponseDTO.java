package com.example.SEHRA.dto.Coordinator.claimProposal;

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
public class ClaimProposalResponseDTO {
    private String message;
    private String proposalId;
}
