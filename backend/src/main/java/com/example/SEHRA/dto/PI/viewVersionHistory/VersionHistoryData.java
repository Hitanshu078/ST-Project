package com.example.SEHRA.dto.PI.viewVersionHistory;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VersionHistoryData {

    private Integer version;
    private String title;
    private String status;
    private String updatedAt;
    private String coordinatorRemark;
}
