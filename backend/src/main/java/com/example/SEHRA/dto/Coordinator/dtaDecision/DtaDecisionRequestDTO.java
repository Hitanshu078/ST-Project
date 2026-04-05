package com.example.SEHRA.dto.Coordinator.dtaDecision;

import com.example.SEHRA.entities.ReviewDecision;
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
public class DtaDecisionRequestDTO {
    @NotNull(message = "Proposal ID cannot be null")
    private UUID proposalId;

    @NotNull(message = "Decision cannot be null")
    private ReviewDecision decision;

    private String remarks;
}
