package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.ProposalReviews;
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
            """)
    Optional<ProposalReviews> findByProposalIdAndVersionAndReviewerId(
            @Param("proposalId") UUID proposalId,
            @Param("version") Integer version,
            @Param("reviewerId") UUID reviewerId);


    @Query("""
        SELECT pr FROM ProposalReviews pr
        WHERE pr.proposalId = :proposalId
        AND pr.version = :version
    """)
    List<ProposalReviews> findByProposalIdAndVersion(
            @Param("proposalId") UUID proposalId,
            @Param("version") Integer version
    );

    @Query("""
        SELECT pr.reviewerId, pr.decision, COUNT(pr)
        FROM ProposalReviews pr
        WHERE pr.reviewerRole = :role
        GROUP BY pr.reviewerId, pr.decision
        """)
    List<Object[]> countDecisionsByRole(@Param("role") UserRole role);
}
