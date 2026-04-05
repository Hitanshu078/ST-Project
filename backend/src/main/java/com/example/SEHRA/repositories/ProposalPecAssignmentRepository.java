package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.ProposalPecAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProposalPecAssignmentRepository extends JpaRepository<ProposalPecAssignment, UUID> {

    /**
     * Find all PEC members assigned to a proposal
     */
    @Query("""
        SELECT ppa FROM ProposalPecAssignment ppa
        WHERE ppa.proposalId = :proposalId
        ORDER BY ppa.assignedAt ASC
        """)
    List<ProposalPecAssignment> findByProposalId(@Param("proposalId") UUID proposalId);

    // will use the save() for creating a new assignment of proposal to pec member


    @Query("""
            SELECT ppa 
            FROM ProposalPecAssignment ppa 
            WHERE ppa.pecMemberId = :pecMemberId
            """)
    List<ProposalPecAssignment> findAssignedProposals(@Param("pecMemberId") UUID pecMemberId);

    @Query("""
        SELECT COUNT(ppa) FROM ProposalPecAssignment ppa 
        WHERE ppa.proposalId = :proposalId
        """)
    long countByProposalId(@Param("proposalId") UUID proposalId);
}