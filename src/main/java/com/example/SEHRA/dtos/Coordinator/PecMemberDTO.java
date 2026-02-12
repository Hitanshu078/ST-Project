package com.example.SEHRA.dtos.Coordinator;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class PecMemberDTO {

    private UUID id;
    private String pecMemberNumber;
    private String name;
    private String expertiseArea;
}
