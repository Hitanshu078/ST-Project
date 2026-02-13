package com.example.SEHRA.dto;

import com.example.SEHRA.entities.ProposalStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProposalDetailsDTO {
    private UUID proposalId;
    private UUID piId;
    private Integer currentVersion;
    private LocalDateTime createdAt;
    private List<ProposalVersionDTO> versions;
}

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
class ProposalVersionDTO {
    private UUID versionId;
    private Integer version;
    private String title;
    private String abstractText;
    private ProposalStatus status;
    private LocalDateTime updatedAt;
}