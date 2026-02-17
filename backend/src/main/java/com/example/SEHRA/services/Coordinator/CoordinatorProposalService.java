package com.example.SEHRA.services.Coordinator;

import com.example.SEHRA.entities.ProposalCoordinatorAssignment;
import com.example.SEHRA.entities.ProposalStatus;
import com.example.SEHRA.entities.Proposals;
import com.example.SEHRA.repositories.ProposalCoordinatorAssignmentRepository;
import com.example.SEHRA.repositories.ProposalRepository;
import com.example.SEHRA.repositories.ProposalVersionsRepository;
import org.springframework.dao.DataIntegrityViolationException;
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

    /**
     * Get all unclaimed proposals available for coordinators to pick
     * These are proposals with version 1 and no coordinator assigned
     */
    @Transactional(readOnly = true)
    public List<Proposals> getUnclaimedProposals() {
        return proposalRepo.findUnclaimedProposals();
    }

    /**
     * Attempt to claim a proposal for a coordinator
     */
    @Transactional
    public boolean claimProposal(UUID proposalId, UUID coordinatorId) {
        try {
            // 1. Create assignment
            ProposalCoordinatorAssignment assignment = ProposalCoordinatorAssignment.builder()
                .proposalId(proposalId)
                .coordinatorId(coordinatorId)
                .build();
            
            assignmentRepo.save(assignment);
            
            // 2. Update status to UNDER_COORDINATOR_REVIEW
            int rowsUpdated = versionRepo.updateStatus(proposalId, 1, ProposalStatus.UNDER_COORDINATOR_REVIEW);
            
            if (rowsUpdated == 0) {
                throw new RuntimeException("Proposal version not found: " + proposalId);
            }
            
            // SUCCESS
            return true;
            
        } 
        catch (DataIntegrityViolationException e) {
            // SQL constraint violation - proposal already claimed by another coordinator
            System.err.println("Constraint violation while claiming proposal " + proposalId + ": " + e.getMessage());
            return false;
            
        } 
        catch (RuntimeException e) {
            // Business logic error - version not found or invalid state
            System.err.println("Runtime error while claiming proposal " + proposalId + ": " + e.getMessage());
            throw e; // Re-throw to rollback transaction
            
        } 
        catch (Exception e) {
            // Unexpected error - database connection issues, etc.
            System.err.println("Unexpected error while claiming proposal " + proposalId + ": " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
    
    /**
     * Get all proposals assigned to a specific coordinator
     */
    @Transactional(readOnly = true)
    public List<ProposalCoordinatorAssignment> getMyAssignedProposals(UUID coordinatorId) {
        return assignmentRepo.findByCoordinatorId(coordinatorId);
    }
}