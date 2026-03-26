package com.example.SEHRA.services.Coordinator;

import com.example.SEHRA.entities.ProposalCoordinatorAssignment;
import com.example.SEHRA.entities.ProposalStatus;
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
        // Fetch the proposal to get its current version
        Proposals currentProposal = proposalRepo.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found: " + proposalId));

        // 1. Create assignment
        ProposalCoordinatorAssignment assignment = ProposalCoordinatorAssignment.builder()
            .proposalId(proposalId)
            .coordinatorId(coordinatorId)
            .build();
        
        // If this violates unique constraint, DB throws DataIntegrityViolationException (Bubbles to Handler!)
        assignmentRepo.save(assignment);
        
        // 2. Update status to UNDER_COORDINATOR_REVIEW for the LATEST version, not version 1!
        int rowsUpdated = versionRepo.updateStatus(proposalId, currentProposal.getCurrentVersion(), ProposalStatus.UNDER_COORDINATOR_REVIEW);
        
        if (rowsUpdated == 0) {
            throw new RuntimeException("Proposal version not found: " + proposalId);
        }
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
}
