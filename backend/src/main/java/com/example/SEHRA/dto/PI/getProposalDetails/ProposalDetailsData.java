package com.example.SEHRA.dto.PI.getProposalDetails;

import lombok.*;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProposalDetailsData {

    private UUID proposalId;
    private Integer version;
    private String title;
    private String abstractText;
    private String status;
    private String updatedAt;
    private String coordinatorRemark;
}
