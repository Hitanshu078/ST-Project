package com.example.SEHRA.dto.Pec.getProposalDetails;

import jakarta.validation.constraints.NotNull;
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
public class ProposalDetailsResponseDTO {
    
    @NotNull(message = "Proposal ID cannot be null")
    private UUID proposalId;
}
