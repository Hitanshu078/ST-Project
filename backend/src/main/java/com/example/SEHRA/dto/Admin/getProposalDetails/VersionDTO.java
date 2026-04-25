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
public class VersionDTO {

    private int version;
    private String title;
    private String abstractText;
    private String status;
    private LocalDateTime updatedAt;
}
