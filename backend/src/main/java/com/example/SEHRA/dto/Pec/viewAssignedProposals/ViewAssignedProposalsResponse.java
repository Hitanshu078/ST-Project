package com.example.SEHRA.dto.Pec.viewAssignedProposals;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ViewAssignedProposalsResponse {

    private String message;
    private List<AssignedProposalDetailsData> proposals;
}