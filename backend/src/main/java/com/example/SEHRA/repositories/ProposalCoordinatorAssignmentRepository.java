package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.ProposalCoordinatorAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

import java.util.UUID;

@Repository
public interface ProposalCoordinatorAssignmentRepository extends JpaRepository<ProposalCoordinatorAssignment, UUID> {

    /**
     * Find all proposals assigned to a specific coordinator
     */
    @Query("""
            SELECT pca FROM ProposalCoordinatorAssignment pca
            WHERE pca.coordinatorId = :coordinatorId
            ORDER BY pca.assignedAt DESC
            """)
    List<ProposalCoordinatorAssignment> findByCoordinatorId(@Param("coordinatorId") UUID coordinatorId);
    
    boolean existsByProposalId(UUID proposalId);
    
    @Query("""
            SELECT pca FROM ProposalCoordinatorAssignment pca
            WHERE pca.proposalId = :proposalId
            """)
    Optional<ProposalCoordinatorAssignment> findByProposalId(@Param("proposalId") UUID proposalId);
    
    boolean existsByProposalIdAndCoordinatorId(UUID proposalId, UUID coordinatorId);


    // using the save() to create a new assignment

}