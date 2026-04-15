package com.example.SEHRA.services.Coordinator;

import com.example.SEHRA.entities.PecMember;
import com.example.SEHRA.entities.ProposalPecAssignment;
import com.example.SEHRA.entities.ProposalStatus;
import com.example.SEHRA.entities.ProposalVersions;
import com.example.SEHRA.entities.Proposals;
import com.example.SEHRA.entities.UserRole;
import com.example.SEHRA.repositories.PecMemberRepository;
import com.example.SEHRA.repositories.ProposalCoordinatorAssignmentRepository;
import com.example.SEHRA.repositories.ProposalPecAssignmentRepository;
import com.example.SEHRA.repositories.ProposalRepository;
import com.example.SEHRA.repositories.ProposalVersionsRepository;
import com.example.SEHRA.services.AuditService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class CoordinatorPecService {

    private final PecMemberRepository pecMemberRepo;
    private final ProposalPecAssignmentRepository pecAssignmentRepo;
    private final ProposalRepository proposalRepo;
    private final ProposalVersionsRepository versionRepo;
    private final ProposalCoordinatorAssignmentRepository coordinatorAssignmentRepo;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<PecMember> getAllPecMembers() {
        return pecMemberRepo.findAllPecMembers();
    }

    @Transactional
    public void assignPecMembers(UUID proposalId, List<UUID> pecMemberIds) {
        // 1. Get current version from proposals table
        Proposals proposal = proposalRepo.findById(proposalId)
            .orElseThrow(() -> new RuntimeException("Proposal not found: " + proposalId));
        
        int currentVersion = proposal.getCurrentVersion();
        
        // 2. Get proposal version and validate status
        ProposalVersions version = versionRepo.findByProposalIdAndVersion(proposalId, currentVersion)
            .orElseThrow(() -> new RuntimeException("Proposal version not found: " + proposalId + ", v" + currentVersion));
        
        // 3. Check if status allows PEC delegation
        if (version.getStatus() != ProposalStatus.UNDER_COORDINATOR_REVIEW &&
            version.getStatus() != ProposalStatus.RESUBMITTED &&
            version.getStatus() != ProposalStatus.SUBMITTED) {
            throw new IllegalStateException(
                "Cannot assign PEC members - proposal must be in an active review state (UNDER_COORDINATOR_REVIEW, RESUBMITTED, or SUBMITTED)."
            );
        }
        
        // 4. Assign PEC members (continue with others if some fail)
        int successCount = 0;
        
        for (UUID pecMemberId : pecMemberIds) {
            try {
                ProposalPecAssignment assignment = ProposalPecAssignment.builder()
                    .proposalId(proposalId)
                    .pecMemberId(pecMemberId)
                    .build();
                
                pecAssignmentRepo.save(assignment);
                successCount++;
                
            } catch (DataIntegrityViolationException e) {
                // Keep this catch! So we can skip duplicates and keep assigning the rest.
                System.err.println("PEC member " + pecMemberId + " already assigned.");
            }
        }
        
        // 5. Update status if at least one succeeded
        if (successCount > 0) {
            int rowsUpdated = versionRepo.updateStatus(proposalId, currentVersion, ProposalStatus.UNDER_PEC_REVIEW);

            if (rowsUpdated == 0) {
                throw new RuntimeException("Failed to update proposal status");
            }

            UUID coordinatorId = coordinatorAssignmentRepo.findByProposalId(proposalId)
                    .map(a -> a.getCoordinatorId())
                    .orElse(null);
            auditService.log(proposalId, "PEC_MEMBERS_ASSIGNED", coordinatorId, UserRole.COORDINATOR,
                    String.format("{\"count\": %d, \"version\": %d}", successCount, currentVersion));
        } else {
            throw new IllegalArgumentException("Failed to assign any PEC members. They may already be assigned!");
        }
    }

    @Transactional(readOnly = true)
    public List<ProposalPecAssignment> getPecAssignmentsForProposal(UUID proposalId) {
        return pecAssignmentRepo.findByProposalId(proposalId);
    }
}
