package com.example.SEHRA.services.Pec;

import com.example.SEHRA.dtos.Pec.ProposalDetailsDTO;

import com.example.SEHRA.entities.ProposalPecAssignment;
import com.example.SEHRA.entities.ProposalVersions;
import com.example.SEHRA.entities.Proposals;

import com.example.SEHRA.repositories.Pec.ProposalPecAssignmentRepository;
import com.example.SEHRA.repositories.Pec.ProposalRepository;
import com.example.SEHRA.repositories.Pec.ProposalVersionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class PecProposalService {

    private final ProposalPecAssignmentRepository assignmentRepository;
    private final ProposalRepository proposalRepository;
    private final ProposalVersionRepository versionRepository;

    public PecProposalService(
            ProposalPecAssignmentRepository assignmentRepository,
            ProposalRepository proposalRepository,
            ProposalVersionRepository versionRepository) {
        this.assignmentRepository = assignmentRepository;
        this.proposalRepository = proposalRepository;
        this.versionRepository = versionRepository;
    }

    /**
     * Get all proposals assigned to a specific PEC member
     */
    @Transactional(readOnly = true)
    public List<ProposalPecAssignment> getAssignedProposals(UUID pecMemberId) {
        try {
            return assignmentRepository.findAssignedProposals(pecMemberId);
        } catch (Exception e) {
            System.err.println("Error fetching assigned proposals: " + e.getMessage());
            throw new RuntimeException("Error fetching assigned proposals", e);
        }
    }

    /**
     * Get full details of a proposal (Current Version Only)
     */
    @Transactional(readOnly = true)
    public ProposalDetailsDTO getProposalDetails(UUID proposalId) {
        try {
            Proposals proposal = proposalRepository.findById(proposalId)
                    .orElseThrow(() -> new RuntimeException("Proposal not found"));

            ProposalVersions version = versionRepository.findByProposalIdAndVersion(proposalId, proposal.getCurrentVersion())
                    .orElseThrow(() -> new RuntimeException("Proposal version not found"));

            return ProposalDetailsDTO.builder()
                    .proposalId(proposal.getId())
                    .piId(proposal.getPiId())
                    .currentVersion(proposal.getCurrentVersion())
                    .title(version.getTitle())
                    .abstractText(version.getAbstractText())
                    .status(version.getStatus())
                    .createdAt(proposal.getCreatedAt())
                    .updatedAt(version.getUpdatedAt())
                    .build();
        } catch (RuntimeException e) {
            // Log and rethrow specific runtime exceptions (like not found)
            System.err.println("Error fetching proposal details: " + e.getMessage());
            throw e;
        } catch (Exception e) {
            // catch-all for other unexpected errors
            System.err.println("Unexpected error fetching proposal details: " + e.getMessage());
            throw new RuntimeException("Error fetching proposal details", e);
        }
    }
}
