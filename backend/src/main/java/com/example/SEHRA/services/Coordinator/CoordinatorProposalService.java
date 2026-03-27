package com.example.SEHRA.services.Coordinator;

import com.example.SEHRA.entities.ProposalCoordinatorAssignment;
import com.example.SEHRA.entities.ProposalStatus;
import com.example.SEHRA.entities.ReviewDecision;
import com.example.SEHRA.entities.ProposalVersions;
import com.example.SEHRA.entities.Proposals;
import com.example.SEHRA.repositories.ProposalCoordinatorAssignmentRepository;
import com.example.SEHRA.repositories.ProposalRepository;
import com.example.SEHRA.repositories.ProposalVersionsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CoordinatorProposalService {

    private final ProposalRepository proposalRepo;
    private final ProposalCoordinatorAssignmentRepository assignmentRepo;
    private final ProposalVersionsRepository versionRepo;

    public CoordinatorProposalService(
            ProposalRepository proposalRepo,
            ProposalCoordinatorAssignmentRepository assignmentRepo,
            ProposalVersionsRepository versionRepo) {
        this.proposalRepo = proposalRepo;
        this.assignmentRepo = assignmentRepo;
        this.versionRepo = versionRepo;
    }

    @Transactional(readOnly = true)
    public List<Proposals> getUnclaimedProposals() {
        return proposalRepo.findUnclaimedProposals();
    }

    @Transactional
    public void claimProposal(UUID proposalId, UUID coordinatorId) {
        // 1. Check if already claimed (defensive)
        if (assignmentRepo.existsByProposalId(proposalId)) {
            throw new IllegalStateException("Proposal " + proposalId + " is already claimed by another coordinator.");
        }

        // Fetch the proposal to get its current version
        Proposals currentProposal = proposalRepo.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found: " + proposalId));

        // 2. Create assignment
        ProposalCoordinatorAssignment assignment = ProposalCoordinatorAssignment.builder()
            .proposalId(proposalId)
            .coordinatorId(coordinatorId)
            .build();
        
        assignmentRepo.save(assignment);
        
        // 3. Update status
        int rowsUpdated = versionRepo.updateStatus(proposalId, currentProposal.getCurrentVersion(), ProposalStatus.UNDER_COORDINATOR_REVIEW);
        
        if (rowsUpdated == 0) {
            throw new RuntimeException("Proposal version not found: " + proposalId);
        }
    }

    @Transactional(readOnly = true)
    public boolean isProposalClaimedBy(UUID proposalId, UUID coordinatorId) {
        return assignmentRepo.existsByProposalIdAndCoordinatorId(proposalId, coordinatorId);
    }
    
    @Transactional(readOnly = true)
    public List<ProposalCoordinatorAssignment> getMyAssignedProposals(UUID coordinatorId) {
        return assignmentRepo.findByCoordinatorId(coordinatorId);
    }

    @Transactional(readOnly = true)
    public Proposals getProposalById(UUID proposalId) {
        return proposalRepo.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found"));
    }

    @Transactional(readOnly = true)
    public ProposalVersions getLatestVersion(UUID proposalId, int version) {
        return versionRepo.findByProposalIdAndVersion(proposalId, version)
                .orElseThrow(() -> new RuntimeException("Version not found"));
    }

    @Transactional
    public void recordCoordinatorDecision(UUID proposalId, UUID coordinatorId, ReviewDecision decision, String remarks) {
        // 1. STRICT OWNERSHIP CHECK
        if (!isProposalClaimedBy(proposalId, coordinatorId)) {
            throw new IllegalStateException("Unauthorized: This proposal is not claimed by you.");
        }

        // 2. Fetch current proposal
        Proposals proposal = proposalRepo.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found: " + proposalId));
        
        // 3. Map decision to status
        ProposalStatus nextStatus;
        switch (decision) {
            case APPROVE -> nextStatus = ProposalStatus.COORDINATOR_APPROVED;
            case REJECT -> nextStatus = ProposalStatus.REJECTED;
            case REVISION -> nextStatus = ProposalStatus.REVISION_REQUESTED;
            default -> throw new IllegalArgumentException("Unknown decision: " + decision);
        }
        
        // 4. Update status for the latest version
        int rowsUpdated = versionRepo.updateStatus(proposalId, proposal.getCurrentVersion(), nextStatus);
        
        if (rowsUpdated == 0) {
            throw new RuntimeException("Failed to update proposal status for v" + proposal.getCurrentVersion());
        }
    }
}
