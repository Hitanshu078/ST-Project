package com.example.SEHRA.services.Pec;


import com.example.SEHRA.entities.Proposals;
import com.example.SEHRA.entities.ReviewDecision;
import com.example.SEHRA.entities.UserRole;
import com.example.SEHRA.entities.ProposalReviews;

import com.example.SEHRA.repositories.ProposalReviewRepository;
import com.example.SEHRA.repositories.ProposalRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class PecReviewService {

    private final ProposalReviewRepository reviewRepository;
    private final ProposalRepository proposalRepository;

    public PecReviewService(ProposalReviewRepository reviewRepository, ProposalRepository proposalRepository) {
        this.reviewRepository = reviewRepository;
        this.proposalRepository = proposalRepository;
    }

    @Transactional
    public void submitReview(UUID proposalId,
        Integer version,
        UUID reviewerId,
        UserRole reviewerRole,
        ReviewDecision decision,
        String remarks) {


        // 1. Validate proposal exists
        Proposals proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found"));

        // 2. Check if review already exists for this version by this reviewer
        Optional<ProposalReviews> existingReview = reviewRepository
            .findByProposalIdAndVersionAndReviewerId(
                proposalId, 
                version, 
                reviewerId
            );

        if (existingReview.isPresent()) {
            throw new IllegalStateException("Review already submitted for this version");
        }

        // 3. Create Entity from DTO
        ProposalReviews review = ProposalReviews.builder()
            .proposalId(proposalId)
            .version(version)
            .reviewerId(reviewerId)
            .reviewerRole(reviewerRole)
            .decision(decision)
            .remarks(remarks)
            // .createdAt(LocalDateTime.now())
            .build();

        // 3. Save to DB (If constraints fail, throws DataIntegrityViolationException)
        reviewRepository.save(review);
        proposalRepository.save(proposal);
    }
}
