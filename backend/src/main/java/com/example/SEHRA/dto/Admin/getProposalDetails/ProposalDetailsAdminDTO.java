package com.example.SEHRA.dto.Admin.getProposalDetails;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProposalDetailsAdminDTO {

    private UUID proposalId;
    private String piName;
    private String piEmail;
    private String coordinatorName;
    private int currentVersion;
    private LocalDateTime submittedAt;
    private List<VersionDTO> versions;
    private List<ReviewDTO> reviews;
}
