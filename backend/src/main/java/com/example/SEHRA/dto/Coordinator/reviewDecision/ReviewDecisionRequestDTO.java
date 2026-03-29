package com.example.SEHRA.dto.Coordinator.reviewDecision;

import jakarta.validation.constraints.NotNull;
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
public class ReviewDecisionRequestDTO {
    @NotNull(message = "Proposal ID cannot be null")
    private UUID proposalId;
    
    private String remarks;
}
