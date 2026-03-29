package com.example.SEHRA.dto.Coordinator.assignPecMembers;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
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
    
    @NotNull(message = "Proposal ID cannot be null")
    private UUID proposalId;
    
    @NotEmpty(message = "PEC members list cannot be empty")
    private List<UUID> pecMemberIds;
}
