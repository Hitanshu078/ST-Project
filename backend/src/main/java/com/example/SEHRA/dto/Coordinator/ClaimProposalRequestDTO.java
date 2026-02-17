package com.example.SEHRA.dto.Coordinator;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClaimProposalRequestDTO {
    private UUID proposalId;
    private UUID coordinatorId;
}