package com.example.SEHRA.dto.Coordinator.getPECMembers;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PecMemberDTO {
    private UUID pecMemberId;
    private UUID userId;
    private String name;
    private String expertiseArea;
}
