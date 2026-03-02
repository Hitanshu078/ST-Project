package com.example.SEHRA.dto.PI.getProposalDetails;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GetProposalDetailsResponse {

    private String message;
    private ProposalDetailsData proposal;
}
