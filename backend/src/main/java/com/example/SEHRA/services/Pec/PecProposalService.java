package com.example.SEHRA.services.Pec;

import com.example.SEHRA.dto.Pec.viewAssignedProposals.AssignedProposalDetailsData;
import com.example.SEHRA.dto.Pec.getProposalDetails.getProposalDetailsResponse;

import com.example.SEHRA.entities.ProposalPecAssignment;
import com.example.SEHRA.entities.ProposalVersions;
import com.example.SEHRA.entities.Proposals;

import com.example.SEHRA.repositories.ProposalPecAssignmentRepository;
import com.example.SEHRA.repositories.ProposalRepository;
import com.example.SEHRA.repositories.ProposalVersionsRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.ArrayList;

@Service
public class PecProposalService {

    private final ProposalPecAssignmentRepository assignmentRepository;
    private final ProposalRepository proposalRepository;
    private final ProposalVersionsRepository versionRepository;

    public PecProposalService(
            ProposalPecAssignmentRepository assignmentRepository,
            ProposalRepository proposalRepository,
            ProposalVersionsRepository versionRepository) {

        this.assignmentRepository = assignmentRepository;
        this.proposalRepository = proposalRepository;
        this.versionRepository = versionRepository;
    }

    @Transactional(readOnly = true)
    public List<AssignedProposalDetailsData> getAssignedProposals(UUID pecMemberId) {
        List<ProposalPecAssignment> assignments =assignmentRepository.findAssignedProposals(pecMemberId);
        List<AssignedProposalDetailsData> response = new ArrayList<>();
        for (ProposalPecAssignment a : assignments) {
            response.add(
                    AssignedProposalDetailsData.builder()
                            .assignmentId(a.getId())
                            .proposalId(a.getProposalId())
                            .pecMemberId(a.getPecMemberId())
                            .assignedAt(a.getAssignedAt())
                            .build()
            );
        }
        return response;
    }

    @Transactional(readOnly = true)
    public Proposals getProposal(UUID proposalId) {
        
        return proposalRepository.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found"));
    }

    @Transactional(readOnly = true)
    public ProposalVersions getCurrentVersion(UUID proposalId, Integer versionNumber) {

        return versionRepository.findByProposalIdAndVersion(proposalId, versionNumber)
                .orElseThrow(() -> new RuntimeException("Proposal version not found"));
    }
}
