package com.example.SEHRA.services.Coordinator;

import com.example.SEHRA.entities.PecMember;
import com.example.SEHRA.entities.ProposalPecAssignment;
import com.example.SEHRA.entities.ProposalStatus;
import com.example.SEHRA.entities.ProposalVersions;
import com.example.SEHRA.entities.Proposals;
import com.example.SEHRA.repositories.PecMemberRepository;
import com.example.SEHRA.repositories.ProposalPecAssignmentRepository;
import com.example.SEHRA.repositories.ProposalRepository;
import com.example.SEHRA.repositories.ProposalVersionsRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CoordinatorPecService {

    private final PecMemberRepository pecMemberRepo;
    private final ProposalPecAssignmentRepository pecAssignmentRepo;
    private final ProposalRepository proposalRepo;
    private final ProposalVersionsRepository versionRepo;

    public CoordinatorPecService(
            PecMemberRepository pecMemberRepo,
            ProposalPecAssignmentRepository pecAssignmentRepo,
            ProposalRepository proposalRepo,
            ProposalVersionsRepository versionRepo) {
        this.pecMemberRepo = pecMemberRepo;
        this.pecAssignmentRepo = pecAssignmentRepo;
        this.proposalRepo = proposalRepo;
        this.versionRepo = versionRepo;
    }

    /**
     * Get all available PEC members
     */
    @Transactional(readOnly = true)
    public List<PecMember> getAllPecMembers() {
        return pecMemberRepo.findAllPecMembers();
    }

    /**
     * Assign multiple PEC members to a proposal
     */
    @Transactional
    public boolean assignPecMembers(UUID proposalId, List<UUID> pecMemberIds) {
        try {
            // 1. Get current version from proposals table
            Proposals proposal = proposalRepo.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found: " + proposalId));
            
            int currentVersion = proposal.getCurrentVersion();
            
            // 2. Get proposal version and validate status
            ProposalVersions version = versionRepo.findByProposalIdAndVersion(proposalId, currentVersion)
                .orElseThrow(() -> new RuntimeException("Proposal version not found: " + proposalId + ", v" + currentVersion));
            
            // 3. Check if status is UNDER_COORDINATOR_REVIEW
            if (version.getStatus() != ProposalStatus.UNDER_COORDINATOR_REVIEW) {
                throw new IllegalStateException(
                    "Cannot assign PEC members - proposal must be UNDER_COORDINATOR_REVIEW. Current status: " + version.getStatus()
                );
            }
            
            // 4. Empty list check
            if (pecMemberIds == null || pecMemberIds.isEmpty()) {
                throw new IllegalArgumentException("PEC member list cannot be empty");
            }
            
            // 5. Assign PEC members (continue with others if some fail)
            int successCount = 0;
            int failureCount = 0;
            
            for (UUID pecMemberId : pecMemberIds) {
                try {
                    ProposalPecAssignment assignment = ProposalPecAssignment.builder()
                        .proposalId(proposalId)
                        .pecMemberId(pecMemberId)
                        .build();
                    
                    pecAssignmentRepo.save(assignment);
                    successCount++;
                    
                } 
                catch (DataIntegrityViolationException e) {
                    // UNIQUE constraint violation - PEC member already assigned
                    System.err.println("PEC member " + pecMemberId + " already assigned to proposal " + proposalId);
                    failureCount++;
                }
            }
            
            // 6. Update status to UNDER_PEC_REVIEW if at least one succeeded
            if (successCount > 0) {
                int rowsUpdated = versionRepo.updateStatus(proposalId, currentVersion, ProposalStatus.UNDER_PEC_REVIEW);
                
                if (rowsUpdated == 0) {
                    throw new RuntimeException("Failed to update proposal status");
                }
                
                System.out.println("Assigned " + successCount + " PEC members to proposal " + proposalId + 
                                   " (failed: " + failureCount + ")");
                return true;
            } 
            else {
                System.err.println("Failed to assign any PEC members to proposal " + proposalId);
                return false;
            }
            
        } 
        catch (IllegalStateException e) {
            // Wrong status - cannot assign PEC
            System.err.println("Status validation error: " + e.getMessage());
            throw e; // Re-throw to rollback transaction
            
        }
        catch (IllegalArgumentException e) {
            // Invalid arguments - empty list, etc.
            System.err.println("Invalid arguments: " + e.getMessage());
            throw e; // Re-throw to rollback transaction
            
        }
        catch (RuntimeException e) {
            // Business logic error - proposal/version not found
            System.err.println("Runtime error while assigning PEC members: " + e.getMessage());
            throw e; // Re-throw to rollback transaction
            
        }
        catch (Exception e) {
            // Unexpected error
            System.err.println("Unexpected error while assigning PEC members: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to assign PEC members", e);
        }
    }

    /**
     * Get all PEC members assigned to a proposal
     */
    @Transactional(readOnly = true)
    public List<ProposalPecAssignment> getPecAssignmentsForProposal(UUID proposalId) {
        return pecAssignmentRepo.findByProposalId(proposalId);
    }
}