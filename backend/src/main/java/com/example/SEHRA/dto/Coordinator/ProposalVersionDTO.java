package com.example.SEHRA.dto.Coordinator;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import com.example.SEHRA.entities.ProposalStatus;
import java.time.LocalDateTime;
import java.util.UUID;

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