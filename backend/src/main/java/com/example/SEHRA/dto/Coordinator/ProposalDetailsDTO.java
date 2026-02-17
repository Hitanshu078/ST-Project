package com.example.SEHRA.dto.Coordinator;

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