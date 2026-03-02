package com.example.SEHRA.dto.PI.uploadProposal;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UploadProposalRequest {

    private String userId;     // PI userId
    private String title;
    private String abstractText;
}
