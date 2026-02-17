package com.example.SEHRA.dtos.PecReview;

import com.example.SEHRA.entities.ReviewDecision;
import com.example.SEHRA.entities.UserRole;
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
public class SubmitReviewRequestDTO {
    
    private UUID proposalId;
    private Integer version;
    private UUID reviewerId;
    private UserRole reviewerRole;
    private ReviewDecision decision;
    private String remarks;
}
