package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.ProposalReviews;
import com.example.SEHRA.entities.ReviewStages;
import com.example.SEHRA.entities.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProposalReviewRepository extends JpaRepository<ProposalReviews, UUID> {

    @Query("""
                SELECT pr FROM ProposalReviews pr
                WHERE pr.proposalId = :proposalId 
                AND pr.version = :version 
                AND pr.reviewerId = :reviewerId 
                AND pr.reviewStage = :stage
            """)
    Optional<ProposalReviews> findByProposalIdAndVersionAndReviewerIdAndReviewStage(
            @Param("proposalId") UUID proposalId,
            @Param("version") Integer version,
            @Param("reviewerId") UUID reviewerId,
            @Param("stage") ReviewStages stage);

    @Query("""
                SELECT COUNT(pr) 
                FROM ProposalReviews pr 
                WHERE pr.proposalId = :proposalId 
                AND pr.version = :version 
                AND pr.reviewerRole = :role
            """)
    long countByProposalIdAndVersionAndReviewerRole(
            @Param("proposalId") UUID proposalId, 
            @Param("version") Integer version,
            @Param("role") UserRole role);

    @Query("""
                SELECT pr FROM ProposalReviews pr
                WHERE pr.proposalId = :proposalId
                AND pr.version = :version
            """)
    List<ProposalReviews> findByProposalIdAndVersion(@Param("proposalId") UUID proposalId,@Param("version") Integer version);

    @Query("""
                SELECT pr FROM ProposalReviews pr
                WHERE pr.proposalId = :proposalId
                ORDER BY pr.version ASC, pr.createdAt ASC
            """)
    List<ProposalReviews> findAllByProposalIdOrderByVersionAsc(@Param("proposalId") UUID proposalId);

    @Query(value = """
            SELECT pr.reviewer_id, pr.decision, COUNT(pr.id)
            FROM proposal_reviews pr
            WHERE CAST(pr.reviewer_role AS TEXT) = :role
            GROUP BY pr.reviewer_id, pr.decision
            """, nativeQuery = true)
    List<Object[]> countDecisionsByRole(@Param("role") String role);
}
