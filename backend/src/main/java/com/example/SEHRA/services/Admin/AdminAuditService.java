package com.example.SEHRA.services.Admin;

import com.example.SEHRA.dto.Admin.getAuditLogs.AuditLogDTO;
import com.example.SEHRA.entities.*;
import com.example.SEHRA.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@RequiredArgsConstructor
@Service
public class AdminAuditService {

    private final ProposalAuditLogsRepository auditLogsRepository;
    private final ProposalRepository proposalRepository;
    private final ProposalVersionsRepository proposalVersionsRepository;
    private final PIRepository piRepository;
    private final CoordinatorRepository coordinatorRepository;
    private final PecMemberRepository pecMemberRepository;

    /**
     * Returns the full chronological audit trail for a single proposal (timestamp ASC).
     */
    @Transactional(readOnly = true)
    public List<AuditLogDTO> getAuditLogsForProposal(UUID proposalId) {
        if (!proposalRepository.existsById(proposalId)) {
            throw new RuntimeException("Proposal not found");
        }

        String title = resolveProposalTitle(proposalId);
        List<AuditLogDTO> result = new ArrayList<>();

        for (ProposalAuditLogs log : auditLogsRepository.findByProposalId(proposalId)) {
            result.add(enrich(log, title));
        }

        return result;
    }

    /**
     * Returns all audit log entries across all proposals (timestamp DESC).
     */
    @Transactional(readOnly = true)
    public List<AuditLogDTO> getAllAuditLogs() {
        // Pre-fetch proposal titles to avoid N+1 queries
        Map<UUID, String> titleCache = new HashMap<>();
        for (Proposals proposal : proposalRepository.findAll()) {
            titleCache.put(proposal.getId(), resolveProposalTitle(proposal));
        }

        List<AuditLogDTO> result = new ArrayList<>();
        for (ProposalAuditLogs log : auditLogsRepository.findAllOrderByTimestampDesc()) {
            String title = titleCache.getOrDefault(log.getProposalId(), "Unknown");
            result.add(enrich(log, title));
        }

        return result;
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private AuditLogDTO enrich(ProposalAuditLogs log, String proposalTitle) {
        String performedByName = resolvePerformerName(log.getPerformedBy(), log.getRole());

        return AuditLogDTO.builder()
                .id(log.getId())
                .proposalId(log.getProposalId())
                .proposalTitle(proposalTitle)
                .action(log.getAction())
                .performedBy(log.getPerformedBy())
                .performedByName(performedByName)
                .role(log.getRole())
                .timestamp(log.getTimestamp())
                .metadata(log.getMetadata())
                .build();
    }

    private String resolvePerformerName(UUID userId, UserRole role) {
        if (userId == null || role == null) {
            return "Unknown";
        }
        return switch (role) {
            case PI -> piRepository.findByUserId(userId)
                    .map(PI::getName).orElse("Unknown");
            case COORDINATOR -> coordinatorRepository.findByUserId(userId)
                    .map(Coordinator::getName).orElse("Unknown");
            case PEC -> pecMemberRepository.findByUserId(userId)
                    .map(PecMember::getName).orElse("Unknown");
            default -> "Unknown";
        };
    }

    private String resolveProposalTitle(UUID proposalId) {
        return proposalRepository.findById(proposalId)
                .map(this::resolveProposalTitle)
                .orElse("Unknown");
    }

    private String resolveProposalTitle(Proposals proposal) {
        return proposalVersionsRepository
                .findByProposalIdAndVersion(proposal.getId(), proposal.getCurrentVersion())
                .map(ProposalVersions::getTitle)
                .orElse("Unknown");
    }
}
