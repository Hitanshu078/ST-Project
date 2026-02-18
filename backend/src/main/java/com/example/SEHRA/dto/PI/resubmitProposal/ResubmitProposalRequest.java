package com.example.SEHRA.dto.PI.resubmitProposal;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResubmitProposalRequest {

    private String proposalId;
    private String title;
    private String abstractText;
}
