package com.example.SEHRA.dto.PI.viewVersionHistory;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ViewVersionHistoryResponse {

    private String message;
    private List<VersionHistoryData> versions;
}
