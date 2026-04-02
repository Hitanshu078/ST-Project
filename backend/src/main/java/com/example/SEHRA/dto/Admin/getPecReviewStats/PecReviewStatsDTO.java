package com.example.SEHRA.dto.Admin.getPecReviewStats;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PecReviewStatsDTO {

    private UUID userId;
    private UUID pecMemberId;
    private String name;
    private String expertiseArea;
    private long approveCount;
    private long rejectCount;
    private long revisionCount;
}
