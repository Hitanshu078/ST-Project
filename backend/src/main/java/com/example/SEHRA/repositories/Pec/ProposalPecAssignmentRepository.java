package com.example.SEHRA.repositories.Pec;

import com.example.SEHRA.entities.ProposalPecAssignment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProposalPecAssignmentRepository extends JpaRepository<ProposalPecAssignment, UUID> {

    @Query("SELECT ppa 
            FROM ProposalPecAssignment ppa 
            WHERE ppa.pecMemberId = :pecMemberId")
    List<ProposalPecAssignment> findAssignedProposals(@Param("pecMemberId") UUID pecMemberId);
}
