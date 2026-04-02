package com.example.SEHRA.dto.Admin.getCoordinatorReviewStats;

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
public class CoordinatorReviewStatsDTO {

    private UUID userId;
    private UUID coordinatorId;
    private String name;
    private long approveCount;
    private long rejectCount;
    private long revisionCount;
}
