package com.example.SEHRA.services.Admin;

import com.example.SEHRA.dto.Admin.getAllProposals.ProposalSummaryDTO;
import com.example.SEHRA.dto.Admin.getProposalDetails.ProposalDetailsAdminDTO;
import com.example.SEHRA.dto.Admin.getProposalDetails.ReviewDTO;
import com.example.SEHRA.dto.Admin.getProposalDetails.VersionDTO;
import com.example.SEHRA.entities.*;
import com.example.SEHRA.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@RequiredArgsConstructor
@Service
public class AdminProposalService {

    private final ProposalRepository proposalRepository;
    private final ProposalVersionsRepository versionsRepository;
    private final ProposalReviewRepository reviewRepository;
    private final PIRepository piRepository;
    private final CoordinatorRepository coordinatorRepository;
    private final PecMemberRepository pecMemberRepository;
    private final ProposalCoordinatorAssignmentRepository coordinatorAssignmentRepository;
    private final UserRepository userRepository;

    /**
     * Returns a summary of all proposals (latest version title/status + PI + coordinator).
     */
    @Transactional(readOnly = true)
    public List<ProposalSummaryDTO> getAllProposals() {
        List<ProposalSummaryDTO> result = new ArrayList<>();

        for (Proposals proposal : proposalRepository.findAllOrderByCreatedAtDesc()) {
            ProposalVersions current = versionsRepository
                    .findByProposalIdAndVersion(proposal.getId(), proposal.getCurrentVersion())
                    .orElse(null);

            String title = current != null ? current.getTitle() : "Unknown";
            String status = current != null ? current.getStatus().name() : "Unknown";

            String piName = piRepository.findById(proposal.getPiId())
                    .map(PI::getName).orElse("Unknown");

            String coordinatorName = coordinatorAssignmentRepository.findByProposalId(proposal.getId())
                    .flatMap(a -> coordinatorRepository.findById(a.getCoordinatorId()))
                    .map(Coordinator::getName).orElse(null);

            result.add(ProposalSummaryDTO.builder()
                    .proposalId(proposal.getId())
                    .title(title)
                    .status(status)
                    .currentVersion(proposal.getCurrentVersion())
                    .piName(piName)
                    .coordinatorName(coordinatorName)
                    .submittedAt(proposal.getCreatedAt())
                    .build());
        }

        return result;
    }

    /**
     * Returns the full details for a single proposal: all versions, all reviews.
     */
    @Transactional(readOnly = true)
    public ProposalDetailsAdminDTO getProposalDetails(UUID proposalId) {
        Proposals proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found"));

        PI pi = piRepository.findById(proposal.getPiId())
                .orElseThrow(() -> new RuntimeException("PI not found"));

        String piEmail = userRepository.findById(pi.getUserId())
                .map(User::getEmail).orElse("Unknown");

        String coordinatorName = coordinatorAssignmentRepository.findByProposalId(proposalId)
                .flatMap(a -> coordinatorRepository.findById(a.getCoordinatorId()))
                .map(Coordinator::getName).orElse(null);

        List<VersionDTO> versions = versionsRepository
                .findAllVersionsByProposalId(proposalId)
                .stream()
                .map(v -> VersionDTO.builder()
                        .version(v.getVersion())
                        .title(v.getTitle())
                        .abstractText(v.getAbstractText())
                        .status(v.getStatus().name())
                        .updatedAt(v.getUpdatedAt())
                        .build())
                .toList();

        List<ReviewDTO> reviews = new ArrayList<>();
        for (ProposalReviews review : reviewRepository.findAllByProposalIdOrderByVersionAsc(proposalId)) {
            reviews.add(ReviewDTO.builder()
                    .version(review.getVersion())
                    .reviewerName(resolveReviewerName(review.getReviewerId(), review.getReviewerRole()))
                    .reviewerRole(review.getReviewerRole().name())
                    .reviewStage(review.getReviewStage().name())
                    .decision(review.getDecision() != null ? review.getDecision().name() : null)
                    .remarks(review.getRemarks())
                    .createdAt(review.getCreatedAt())
                    .build());
        }

        return ProposalDetailsAdminDTO.builder()
                .proposalId(proposal.getId())
                .piName(pi.getName())
                .piEmail(piEmail)
                .coordinatorName(coordinatorName)
                .currentVersion(proposal.getCurrentVersion())
                .submittedAt(proposal.getCreatedAt())
                .versions(versions)
                .reviews(reviews)
                .build();
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private String resolveReviewerName(UUID reviewerId, UserRole role) {
        if (reviewerId == null || role == null) return "Unknown";
        return switch (role) {
            case COORDINATOR -> coordinatorRepository.findByUserId(reviewerId)
                    .map(Coordinator::getName).orElse("Unknown");
            case PEC -> pecMemberRepository.findByUserId(reviewerId)
                    .map(PecMember::getName).orElse("Unknown");
            default -> "Unknown";
        };
    }
}
