package com.example.SEHRA.services.Pec;

import lombok.extern.slf4j.Slf4j;

import com.example.SEHRA.entities.ReviewDecision;
import com.example.SEHRA.entities.UserRole;
import com.example.SEHRA.entities.ProposalReviews;
import com.example.SEHRA.entities.ReviewStages;
import com.example.SEHRA.repositories.ProposalReviewRepository;
import com.example.SEHRA.repositories.ProposalRepository;
import com.example.SEHRA.repositories.ProposalPecAssignmentRepository;
import com.example.SEHRA.repositories.ProposalVersionsRepository;
import com.example.SEHRA.services.notifications.NotificationService;
import com.example.SEHRA.services.AuditService;
import com.example.SEHRA.entities.ProposalStatus;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
@Slf4j
public class PecReviewService {

    private final ProposalReviewRepository reviewRepository;
    private final ProposalRepository proposalRepository;
    private final ProposalPecAssignmentRepository pecAssignmentRepository;
    private final ProposalVersionsRepository versionRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;

    private String escJson(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    @Transactional
    public void submitReview(UUID proposalId,
            Integer version,
            UUID reviewerId,
            UserRole reviewerRole,
            ReviewDecision decision,
            String remarks) {

        if (!proposalRepository.existsById(proposalId)) {
            throw new RuntimeException("Proposal not found");
        }

        // 2. Check if review already exists for this version by this reviewer and stage
        Optional<ProposalReviews> existingReview = reviewRepository
                .findByProposalIdAndVersionAndReviewerIdAndReviewStage(
                        proposalId,
                        version,
                        reviewerId,
                        ReviewStages.DECISION_STAGE);

        if (existingReview.isPresent()) {
            throw new IllegalStateException("Review already submitted for this version");
        }

        // 3. Create Entity
        ProposalReviews review = ProposalReviews.builder()
                .proposalId(proposalId)
                .version(version)
                .reviewerId(reviewerId)
                .reviewerRole(reviewerRole)
                .decision(decision)
                .remarks(remarks)
                .reviewStage(ReviewStages.DECISION_STAGE)
                .build();

        // 4. Save review
        reviewRepository.saveAndFlush(review);

        auditService.log(proposalId, "PEC_REVIEW_SUBMITTED", reviewerId, UserRole.PEC,
                String.format("{\"decision\": \"%s\", \"remarks\": \"%s\", \"version\": %d}",
                        decision.name(), escJson(remarks), version));

        // 5. Check if all PEC members have submitted their reviews
        long totalAssignments = pecAssignmentRepository.countByProposalId(proposalId);
        long submittedPECReviews = reviewRepository.countByProposalIdAndVersionAndReviewerRole(proposalId, version,
                UserRole.PEC);

        // If they match, update status to PEC_REVIEW_COMPLETED
        if (totalAssignments > 0 && submittedPECReviews >= totalAssignments) {
            versionRepository.updateStatus(proposalId, version, ProposalStatus.PEC_REVIEW_COMPLETED);

            // Notify Coordinator about completion
            notificationService.notifyCoordinator(proposalId, "PEC Review Completed",
                    "All PEC reviews for proposal title: "
                            + versionRepository.findByProposalIdAndVersion(proposalId, version).get().getTitle()
                            + " are now complete.", true, true);

            notificationService.notifyPI(proposalId, "PEC Review Completed",
                    "All PEC reviews for proposal title: "
                            + versionRepository.findByProposalIdAndVersion(proposalId, version).get().getTitle()
                            + " are now complete and sent to coordinator for final decision.", true, true);
        }
    }
}

