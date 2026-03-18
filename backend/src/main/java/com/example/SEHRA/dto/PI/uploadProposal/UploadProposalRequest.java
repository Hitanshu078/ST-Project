package com.example.SEHRA.dto.PI.uploadProposal;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UploadProposalRequest {

    @NotBlank(message = "Title cannot be blank")
    private String title;
    
    @NotBlank(message = "Abstract cannot be blank")
    private String abstractText;
}
