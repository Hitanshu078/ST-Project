package com.example.SEHRA.dtos.Coordinator;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
@AllArgsConstructor
public class PecResponseDTO {

    private UUID applicationId;
    private String status;

    private boolean canAssignPec;
    private boolean readOnly;
}
