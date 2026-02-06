package com.example.SEHRA.dtos.Coordinator;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class AvailableApplicationDTO {

    private UUID applicationId;
    private String title;
}
