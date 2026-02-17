package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.ProposalVersions;
import com.example.SEHRA.entities.ProposalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProposalVersionsRepository extends JpaRepository<ProposalVersions, UUID> {

    /**
     * Find specific version of a proposal
     */
    @Query("""
        SELECT pv FROM ProposalVersions pv
        WHERE pv.proposalId = :proposalId 
        AND pv.version = :version
        """)
    Optional<ProposalVersions> findByProposalIdAndVersion(
        @Param("proposalId") UUID proposalId, 
        @Param("version") Integer version
    );

    /**
     * Find all versions of a proposal, ordered by version number
    */
    @Query("""
        SELECT pv FROM ProposalVersions pv
        WHERE pv.proposalId = :proposalId
        ORDER BY pv.version ASC
        """)
    List<ProposalVersions> findAllVersionsByProposalId(@Param("proposalId") UUID proposalId);

    /**
     * Find the latest version of a proposal
     */
    // @Query("""
    //     SELECT pv FROM ProposalVersions pv
    //     WHERE pv.proposalId = :proposalId
    //     ORDER BY pv.version DESC
    //     """)
    // Optional<ProposalVersions> findLatestVersionByProposalId(@Param("proposalId") UUID proposalId);

    // update status of a specific version of a proposal 
    @Modifying
    @Query("""
        UPDATE ProposalVersions pv
        SET pv.status = :newStatus
        WHERE pv.proposalId = :proposalId 
        AND pv.version = :version
        """)
    int updateStatus(
        @Param("proposalId") UUID proposalId,
        @Param("version") Integer version,
        @Param("newStatus") ProposalStatus newStatus
    );
}