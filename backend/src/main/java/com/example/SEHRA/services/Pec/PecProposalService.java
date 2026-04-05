package com.example.SEHRA.services.Pec;

import com.example.SEHRA.dto.Pec.viewAssignedProposals.AssignedProposalDetailsData;
import com.example.SEHRA.dto.Pec.getProposalDetails.getProposalDetailsResponse;

import com.example.SEHRA.entities.ProposalPecAssignment;
import com.example.SEHRA.entities.ProposalVersions;
import com.example.SEHRA.entities.Proposals;

import com.example.SEHRA.repositories.ProposalPecAssignmentRepository;
import com.example.SEHRA.repositories.ProposalRepository;
import com.example.SEHRA.repositories.ProposalVersionsRepository;
import com.example.SEHRA.repositories.PIRepository;
import com.example.SEHRA.repositories.ProposalReviewRepository;
import com.example.SEHRA.entities.ProposalReviews;
import com.example.SEHRA.entities.PI;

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
    private final PIRepository piRepository;
    private final ProposalReviewRepository reviewRepository;

    public PecProposalService(
            ProposalPecAssignmentRepository assignmentRepository,
            ProposalRepository proposalRepository,
            ProposalVersionsRepository versionRepository,
            PIRepository piRepository,
            ProposalReviewRepository reviewRepository) {

        this.assignmentRepository = assignmentRepository;
        this.proposalRepository = proposalRepository;
        this.versionRepository = versionRepository;
        this.piRepository = piRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional(readOnly = true)
    public List<AssignedProposalDetailsData> viewAssignedProposals(UUID pecMemberId) {
        List<ProposalPecAssignment> assignments = assignmentRepository.findAssignedProposals(pecMemberId);
        List<AssignedProposalDetailsData> response = new ArrayList<>();
        
        for (ProposalPecAssignment a : assignments) {
            // Fetch proposal to get PI ID and current version
            Proposals proposal = proposalRepository.findById(a.getProposalId())
                    .orElse(null);
            
            if (proposal == null) continue;

            // Fetch PI name
            String piName = piRepository.findById(proposal.getPiId())
                    .map(PI::getName)
                    .orElse("Unknown PI");

            // Fetch current title and abstract
            ProposalVersions currentVer = versionRepository.findByProposalIdAndVersion(proposal.getId(), proposal.getCurrentVersion())
                    .orElse(null);
            
            String title = (currentVer != null) ? currentVer.getTitle() : "Untitled Proposal";
            String abstractText = (currentVer != null) ? currentVer.getAbstractText() : "No abstract available";

            // Check if reviewed by this member for this version (always DECISION_STAGE for PEC)
            var reviewOpt = reviewRepository.findByProposalIdAndVersionAndReviewerIdAndReviewStage(
                    proposal.getId(),
                    proposal.getCurrentVersion(),
                    pecMemberId,
                    com.example.SEHRA.entities.ReviewStages.DECISION_STAGE
            );

            response.add(
                    AssignedProposalDetailsData.builder()
                            .assignmentId(a.getId())
                            .proposalId(a.getProposalId())
                            .pecMemberId(a.getPecMemberId())
                            .title(title)
                            .piName(piName)
                            .currentVersion(proposal.getCurrentVersion())
                            .abstractText(abstractText)
                            .assignedAt(a.getAssignedAt())
                            .reviewed(reviewOpt.isPresent())
                            .reviewerDecision(reviewOpt.map(r -> r.getDecision().name()).orElse(null))
                            .reviewerRemarks(reviewOpt.map(r -> r.getRemarks()).orElse(null))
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
