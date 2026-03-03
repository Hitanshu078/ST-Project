package com.example.SEHRA.dto.PI.viewProposals;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ViewProposalsResponse {

    private String message;
    private List<ProposalData> proposals;
}
