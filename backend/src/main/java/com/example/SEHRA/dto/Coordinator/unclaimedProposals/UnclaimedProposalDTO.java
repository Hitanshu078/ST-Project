package com.example.SEHRA.dto.Coordinator.unclaimedProposals;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UnclaimedProposalDTO {
    private UUID proposalId;
    private UUID piId;
    private String title;
    private String abstractText;
    private Integer currentVersion;
    private LocalDateTime createdAt;
}