package com.example.SEHRA.dto.PI.resubmitProposal;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResubmitProposalRequest {

    @NotBlank(message = "Proposal ID cannot be blank")
    private String proposalId;
    
    @NotBlank(message = "Title cannot be blank")
    private String title;
    
    @NotBlank(message = "Abstract cannot be blank")
    private String abstractText;
}
