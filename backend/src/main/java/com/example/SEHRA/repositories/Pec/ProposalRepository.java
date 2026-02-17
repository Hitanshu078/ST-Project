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
     * Find proposal by ID
     */
    @Query("""
        SELECT p FROM Proposals p
        WHERE p.id = :proposalId
        """)
    Optional<Proposals> findById(@Param("proposalId") UUID proposalId);

}