package com.example.SEHRA.repositories.Pec;

import com.example.SEHRA.entities.ProposalVersions;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProposalVersionRepository extends JpaRepository<ProposalVersions, UUID> {

    @Query("SELECT pv 
            FROM ProposalVersions pv 
            WHERE pv.proposalId = :proposalId 
            AND pv.version = :version")
    Optional<ProposalVersions> findByProposalIdAndVersion(@Param("proposalId") UUID proposalId, @Param("version") Integer version);
}
