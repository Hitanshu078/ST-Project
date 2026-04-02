package com.example.SEHRA.dto.Admin.getAllPecMembers;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PecMemberSummaryDTO {

    private UUID userId;
    private UUID pecMemberId;
    private String name;
    private String expertiseArea;
    private String email;
    private Boolean accessEnabled;
    private LocalDateTime createdAt;
}
