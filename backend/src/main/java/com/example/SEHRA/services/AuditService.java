package com.example.SEHRA.services;

import com.example.SEHRA.entities.ProposalAuditLogs;
import com.example.SEHRA.entities.UserRole;
import com.example.SEHRA.repositories.ProposalAuditLogsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuditService {

    private final ProposalAuditLogsRepository auditLogsRepository;

    public AuditService(ProposalAuditLogsRepository auditLogsRepository) {
        this.auditLogsRepository = auditLogsRepository;
    }

    /**
     * Writes a single audit log entry.
     * Must be called within an existing @Transactional context.
     * If the calling transaction rolls back, this log entry rolls back with it.
     */
    @Transactional(propagation = Propagation.MANDATORY)
    public void log(UUID proposalId, String action, UUID performedBy, UserRole role, String metadata) {
        ProposalAuditLogs entry = ProposalAuditLogs.builder()
                .proposalId(proposalId)
                .action(action)
                .performedBy(performedBy)
                .role(role)
                .metadata(metadata)
                .build();
        auditLogsRepository.save(entry);
    }
}
