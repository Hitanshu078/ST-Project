package com.example.SEHRA.dto.Admin.getProposalDetails;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewDTO {

    private int version;
    private String reviewerName;
    private String reviewerRole;
    private String reviewStage;
    private String decision;
    private String remarks;
    private LocalDateTime createdAt;
}
