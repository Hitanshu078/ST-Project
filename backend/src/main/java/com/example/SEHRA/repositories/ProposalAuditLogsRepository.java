package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.ProposalAuditLogs;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProposalAuditLogsRepository extends JpaRepository<ProposalAuditLogs, UUID> {

    @Query("""
        SELECT pal FROM ProposalAuditLogs pal
        WHERE pal.proposalId = :proposalId
        ORDER BY pal.timestamp ASC
        """)
    List<ProposalAuditLogs> findByProposalId(@Param("proposalId") UUID proposalId);

    @Query("""
        SELECT pal FROM ProposalAuditLogs pal
        ORDER BY pal.timestamp DESC
        """)
    List<ProposalAuditLogs> findAllOrderByTimestampDesc();
}
