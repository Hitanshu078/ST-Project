package com.example.SEHRA.services.Coordinator;

import com.example.SEHRA.entities.*;
import com.example.SEHRA.repositories.*;
import com.example.SEHRA.services.notifications.NotificationService;
import com.example.SEHRA.services.AuditService;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;

import java.util.List;
import java.util.UUID;

@RequiredArgsConstructor
@Service
public class CoordinatorProposalService {

    private final ProposalRepository proposalRepo;
    private final ProposalCoordinatorAssignmentRepository assignmentRepo;
    private final ProposalVersionsRepository versionRepo;
    private final ProposalDtaRepository dtaRepo;
    private final ProposalReviewRepository reviewRepo;
    private final NotificationService notificationService;
    private final AuditService auditService;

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
        int rowsUpdated = versionRepo.updateStatus(proposalId, currentProposal.getCurrentVersion(),
                ProposalStatus.UNDER_COORDINATOR_REVIEW);

        if (rowsUpdated == 0) {
            throw new RuntimeException("Proposal version not found: " + proposalId);
        }

        auditService.log(proposalId, "COORDINATOR_ASSIGNED", coordinatorId, UserRole.COORDINATOR,
                String.format("{\"version\": %d}", currentProposal.getCurrentVersion()));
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
    public void recordCoordinatorDecision(UUID proposalId, UUID coordinatorId, ReviewDecision decision,
            String remarks) {
        // 1. STRICT OWNERSHIP CHECK
        if (!isProposalClaimedBy(proposalId, coordinatorId)) {
            throw new IllegalStateException("Unauthorized: This proposal is not claimed by you.");
        }

        // 2. Fetch current proposal
        Proposals proposal = proposalRepo.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found: " + proposalId));

        // 2. Fetch current version to check status
        ProposalVersions currentVersion = versionRepo
                .findByProposalIdAndVersion(proposalId, proposal.getCurrentVersion())
                .orElseThrow(() -> new RuntimeException("Version not found"));

        ProposalStatus currentStatus = currentVersion.getStatus();

        // 3. ENFORCE STRICT DECISION LIFECYCLE RULES
        // a. Block ALL decisions during active PEC review
        if (currentStatus == ProposalStatus.UNDER_PEC_REVIEW) {
            throw new IllegalStateException("Decision locked: Awaiting all PEC reviews to complete.");
        }

        // b. 'Approve' and 'Reject' ONLY allowed after PEC review is finished
        if ((decision == ReviewDecision.APPROVE || decision == ReviewDecision.REJECT) &&
                currentStatus != ProposalStatus.PEC_REVIEW_COMPLETED) {
            throw new IllegalStateException(
                    "Final decision (Approve/Reject) is only allowed after the PEC review cycle is completed.");
        }

        // c. 'Request Revision' ONLY allowed BEFORE PEC assignment or if the PI
        // resubmitted
        // It is BLOCKED once PEC review is finished (only Approve/Reject remain)
        if (decision == ReviewDecision.REVISION && currentStatus == ProposalStatus.PEC_REVIEW_COMPLETED) {
            throw new IllegalStateException(
                    "Revision blocked: At this stage, you must make a final Approve/Reject decision based on PEC feedback.");
        }

        // 4. Map decision to status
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

        // 5. Save Coordinator Remark to proposal_reviews
        ReviewStages stage = (decision == ReviewDecision.REVISION) ? ReviewStages.REVISION_STAGE
                : ReviewStages.DECISION_STAGE;

        Optional<ProposalReviews> existingReview = reviewRepo.findByProposalIdAndVersionAndReviewerIdAndReviewStage(
                proposalId, proposal.getCurrentVersion(), coordinatorId, stage);

        ProposalReviews review = existingReview.orElse(new ProposalReviews());
        review.setProposalId(proposalId);
        review.setVersion(proposal.getCurrentVersion());
        review.setReviewerId(coordinatorId);
        review.setReviewerRole(UserRole.COORDINATOR);
        review.setDecision(decision);
        review.setReviewStage(stage);
        review.setRemarks(remarks);

        reviewRepo.save(review);
        notificationService.notifyPI(proposalId, "Coordinator Decision",
                "Coordinator has made final decision on your proposal titled " + currentVersion.getTitle(), false, true);

        auditService.log(proposalId, "COORDINATOR_DECISION", coordinatorId, UserRole.COORDINATOR,
                String.format("{\"decision\": \"%s\", \"remarks\": \"%s\", \"version\": %d}",
                        decision.name(), escJson(remarks), proposal.getCurrentVersion()));
    }

    @Transactional
    public String recordDtaDecision(UUID proposalId, String remarks, ReviewDecision decision, UUID coordinatorId) {

        // 1. Ownership check
        if (!isProposalClaimedBy(proposalId, coordinatorId)) {
            throw new IllegalStateException("Unauthorized: This proposal is not claimed by you.");
        }

        // 2. Fetch current version to check status
        Proposals proposal = proposalRepo.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found: " + proposalId));

        ProposalVersions currentVersion = versionRepo
                .findByProposalIdAndVersion(proposalId, proposal.getCurrentVersion())
                .orElseThrow(() -> new RuntimeException("Version not found"));

        if (currentVersion.getStatus() != ProposalStatus.DTA_SIGNED) {
            throw new IllegalStateException("Invalid status: DTA must be signed before a decision can be made.");
        }

        // 3. Map decision to status
        ProposalStatus nextStatus;
        String successMessage;
        switch (decision) {
            case APPROVE -> {
                nextStatus = ProposalStatus.DATA_ACCESS_GRANTED;
                notificationService.notifyPI(proposalId, "Coordinator Decision",
                        "Agreement approved and access granted for the proposal titled " + currentVersion.getTitle(), true,
                        true);
                successMessage = "Agreement approved and access granted successfully.";
            }
            case REVISION -> {
                nextStatus = ProposalStatus.DTA_SENT;
                notificationService.notifyPI(proposalId, "Coordinator Decision",
                        "Revision requested for the agreement titled " + currentVersion.getTitle(), false, true);
                successMessage = "Revision requested for the agreement.";
            }
            default -> throw new IllegalArgumentException(
                    "Only APPROVE or SUBMIT AGAIN (REVISION) are allowed for DTA decisions.");
        }

        // 4. Update status
        versionRepo.updateStatus(proposalId, proposal.getCurrentVersion(), nextStatus);

        String auditAction = (nextStatus == ProposalStatus.DATA_ACCESS_GRANTED) ? "DATA_ACCESS_GRANTED" : "DTA_SENT";
        auditService.log(proposalId, auditAction, coordinatorId, UserRole.COORDINATOR,
                String.format("{\"version\": %d, \"remarks\": \"%s\"}",
                        proposal.getCurrentVersion(), escJson(remarks)));

        return successMessage;
    }


    @Transactional(readOnly = true)
    public Optional<ProposalDta> getProposalDta(UUID proposalId) {
        return dtaRepo.findFirstByProposalIdOrderByUploadedAtDesc(proposalId);
    }

    private String escJson(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
