package com.example.SEHRA.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.SEHRA.entities.ProposalDta;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProposalDtaRepository extends JpaRepository<ProposalDta, UUID> {
    Optional<ProposalDta> findFirstByProposalIdOrderByUploadedAtDesc(UUID proposalId);
}
