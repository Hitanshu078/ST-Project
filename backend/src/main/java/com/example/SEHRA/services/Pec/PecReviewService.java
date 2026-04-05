package com.example.SEHRA.services.Pec;

import com.example.SEHRA.entities.ReviewDecision;
import com.example.SEHRA.entities.UserRole;
import com.example.SEHRA.entities.ProposalReviews;
import com.example.SEHRA.entities.ReviewStages;
import com.example.SEHRA.repositories.ProposalReviewRepository;
import com.example.SEHRA.repositories.ProposalRepository;
import com.example.SEHRA.repositories.ProposalPecAssignmentRepository;
import com.example.SEHRA.repositories.ProposalVersionsRepository;
import com.example.SEHRA.entities.ProposalStatus;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
public class PecReviewService {

    private final ProposalReviewRepository reviewRepository;
    private final ProposalRepository proposalRepository;
    private final ProposalPecAssignmentRepository pecAssignmentRepository;
    private final ProposalVersionsRepository versionRepository;

    public PecReviewService(
            ProposalReviewRepository reviewRepository,
            ProposalRepository proposalRepository,
            ProposalPecAssignmentRepository pecAssignmentRepository,
            ProposalVersionsRepository versionRepository) {
        this.reviewRepository = reviewRepository;
        this.proposalRepository = proposalRepository;
        this.pecAssignmentRepository = pecAssignmentRepository;
        this.versionRepository = versionRepository;
    }

    @Transactional
    public void submitReview(UUID proposalId,
        Integer version,
        UUID reviewerId,
        UserRole reviewerRole,
        ReviewDecision decision,
        String remarks) {
////////////////////////////////////////////////////////////////////////////////////
        System.out.println("DEBUG: submitReview CALLED for proposal: " + proposalId + " (v" + version + ") by " + reviewerId + " with role " + reviewerRole);

        if (!proposalRepository.existsById(proposalId)) {
            throw new RuntimeException("Proposal not found");
        }

        // 2. Check if review already exists for this version by this reviewer and stage
        Optional<ProposalReviews> existingReview = reviewRepository
            .findByProposalIdAndVersionAndReviewerIdAndReviewStage(
                proposalId, 
                version, 
                reviewerId,
                ReviewStages.DECISION_STAGE
            );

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

        // 5. Check if all PEC members have submitted their reviews
        long totalAssignments = pecAssignmentRepository.countByProposalId(proposalId);
        long submittedPECReviews = reviewRepository.countByProposalIdAndVersionAndReviewerRole(proposalId, version, UserRole.PEC);

        System.out.println("DEBUG: PEC Review Submission for Proposal: " + proposalId);
        System.out.println("DEBUG: PEC Assignments: " + totalAssignments + ", PEC Reviews: " + submittedPECReviews);

        // If they match, update status to PEC_REVIEW_COMPLETED
        if (totalAssignments > 0 && submittedPECReviews >= totalAssignments) {
            System.out.println("DEBUG: All PEC reviews completed. Transitioning to PEC_REVIEW_COMPLETED");
            int updated = versionRepository.updateStatus(proposalId, version, ProposalStatus.PEC_REVIEW_COMPLETED);
            System.out.println("DEBUG: Rows updated: " + updated);
        }
    }
}
