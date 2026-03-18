package com.example.SEHRA.dto.Pec.submitReview;

import com.example.SEHRA.entities.ReviewDecision;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import lombok.Builder;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubmitReviewRequest {

    @NotNull(message = "Proposal ID cannot be null")
    private UUID proposalId;
    
    @NotNull(message = "Version cannot be null")
    private Integer version;
    
    @NotNull(message = "Review decision cannot be null")
    private ReviewDecision decision;
    
    @NotBlank(message = "Remarks cannot be blank")
    private String remarks;
}
