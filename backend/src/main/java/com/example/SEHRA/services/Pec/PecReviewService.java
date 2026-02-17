package com.example.SEHRA.services.Pec;

import com.example.SEHRA.dtos.PecReview.SubmitReviewRequestDTO;
import com.example.SEHRA.entities.ProposalReviews;
import com.example.SEHRA.repositories.Pec.ProposalReviewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class PecReviewService {

    private final ProposalReviewRepository reviewRepository;

    public PecReviewService(ProposalReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    /**
     * Submit a review for a proposal
     */
    @Transactional
    public boolean submitReview(SubmitReviewRequestDTO request) {
        try {
            // 1. Check if review already exists for this version by this reviewer
            Optional<ProposalReviews> existingReview = reviewRepository
                .findByProposalIdAndVersionAndReviewerId(
                    request.getProposalId(), 
                    request.getVersion(), 
                    request.getReviewerId()
                );

            if (existingReview.isPresent()) {
                throw new IllegalStateException("Review already submitted for this version");
            }

            // 2. Create Entity from DTO
            ProposalReviews review = ProposalReviews.builder()
                .proposalId(request.getProposalId())
                .version(request.getVersion())
                .reviewerId(request.getReviewerId())
                .reviewerRole(request.getReviewerRole())
                .decision(request.getDecision())
                .remarks(request.getRemarks())
                .createdAt(LocalDateTime.now())
                .build();

            // 3. Save to DB
            reviewRepository.save(review);
            
            return true;

        } catch (Exception e) {
            // Log error here
            System.err.println("Error submitting review: " + e.getMessage());
            throw e;
        }
    }
}
