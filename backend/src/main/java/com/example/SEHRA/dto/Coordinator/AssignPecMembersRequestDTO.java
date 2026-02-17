package com.example.SEHRA.dto.Coordinator;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignPecMembersRequestDTO {
    private UUID proposalId;
    private List<UUID> pecMemberIds;
}
