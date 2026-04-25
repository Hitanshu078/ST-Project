package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.Proposals;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProposalRepository extends JpaRepository<Proposals, UUID> {

    /**
     * Find all unclaimed proposals (version latest only)
     */
    @Query("""
        SELECT p FROM Proposals p
        WHERE NOT EXISTS (
            SELECT 1 FROM ProposalCoordinatorAssignment pca
            WHERE pca.proposalId = p.id
        )
        ORDER BY p.createdAt ASC
        """)
    List<Proposals> findUnclaimedProposals();

    /**
     * Find proposal by ID
     */
    @Query("""
        SELECT p FROM Proposals p
        WHERE p.id = :proposalId
        """)
    Optional<Proposals> findById(@Param("proposalId") UUID proposalId);

    /**
     * Find all proposals of a PI
     */
    @Query("""
        SELECT p FROM Proposals p
        WHERE p.piId = :piId
        ORDER BY p.createdAt DESC
    """)
    List<Proposals> findByPiId(@Param("piId") UUID piId);

    @Query("""
        SELECT p FROM Proposals p
        ORDER BY p.createdAt DESC
        """)
    List<Proposals> findAllOrderByCreatedAtDesc();

}