package com.example.SEHRA.services.PI;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.SEHRA.entities.*;
import com.example.SEHRA.repositories.*;
import com.example.SEHRA.dto.PI.viewProposals.*;
import com.example.SEHRA.dto.PI.getProposalDetails.*;
import com.example.SEHRA.dto.PI.viewVersionHistory.*;
import com.example.SEHRA.dto.PI.dtaUpload.DtaUploadRequest;
import com.example.SEHRA.dto.PI.dtaUpload.DtaUploadResponse;
import com.example.SEHRA.entities.ProposalDta;

import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class PIProposalService {

        @Autowired
        private ProposalRepository proposalRepository;

        @Autowired
        private ProposalVersionsRepository proposalVersionsRepository;

        @Autowired
        private PIRepository piRepository;

        @Autowired
        private ProposalDtaRepository proposalDtaRepository;

        private final String uploadDir = "uploads/dta/";

        /**
         * Upload Proposal (creates proposal + version 1)
         */
        @Transactional
        public void uploadProposal(
                        String userId,
                        String title,
                        String abstractText) {

                UUID userUUID = UUID.fromString(userId);

                PI pi = piRepository.findByUserId(userUUID)
                                .orElseThrow(() -> new RuntimeException("PI not found"));

                // 1️⃣ Create proposal entry
                Proposals proposal = Proposals.builder()
                                .piId(pi.getId())
                                .currentVersion(1)
                                .createdAt(LocalDateTime.now())
                                .build();

                proposalRepository.save(proposal);

                // 2️⃣ Create version entry
                ProposalVersions version = ProposalVersions.builder()
                                .proposalId(proposal.getId())
                                .version(1)
                                .title(title)
                                .abstractText(abstractText)
                                .status(ProposalStatus.SUBMITTED)
                                .updatedAt(LocalDateTime.now())
                                .build();

                proposalVersionsRepository.save(version);
        }

        /**
         * View All Proposals of PI
         */
        public List<ProposalData> getAllProposals(String userId) {

                UUID userUUID = UUID.fromString(userId);

                PI pi = piRepository.findByUserId(userUUID)
                                .orElseThrow(() -> new RuntimeException("PI not found"));

                List<Proposals> proposals = proposalRepository.findByPiId(pi.getId());

                List<ProposalData> response = new ArrayList<>();

                for (Proposals proposal : proposals) {

                        Optional<ProposalVersions> latestVersion = proposalVersionsRepository
                                        .findByProposalIdAndVersion(
                                                        proposal.getId(),
                                                        proposal.getCurrentVersion());

                        String status = latestVersion
                                        .map(v -> v.getStatus().name())
                                        .orElse("UNKNOWN");

                        String title = latestVersion
                                        .map(v -> v.getTitle())
                                        .orElse("No Title Found");

                        response.add(
                                        new ProposalData(
                                                        proposal.getId(),
                                                        proposal.getCurrentVersion(),
                                                        title,
                                                        status,
                                                        proposal.getCreatedAt().toString()));
                }

                return response;
        }

        /**
         * Get Latest Proposal Details
         */
        public ProposalDetailsData getProposalDetails(String proposalId) {

                UUID proposalUUID = UUID.fromString(proposalId);

                Proposals proposal = proposalRepository.findById(proposalUUID)
                                .orElseThrow(() -> new RuntimeException("Proposal not found"));

                ProposalVersions version = proposalVersionsRepository.findByProposalIdAndVersion(
                                proposalUUID,
                                proposal.getCurrentVersion())
                                .orElseThrow(() -> new RuntimeException("Version not found"));

                return new ProposalDetailsData(
                                proposal.getId(),
                                version.getVersion(),
                                version.getTitle(),
                                version.getAbstractText(),
                                version.getStatus().name(),
                                version.getUpdatedAt().toString());
        }

        /**
         * View Full Version History
         */
        public List<VersionHistoryData> getVersionHistory(String proposalId) {

                UUID proposalUUID = UUID.fromString(proposalId);

                List<ProposalVersions> versions = proposalVersionsRepository.findAllVersionsByProposalId(proposalUUID);

                List<VersionHistoryData> response = new ArrayList<>();

                for (ProposalVersions version : versions) {
                        response.add(
                                        new VersionHistoryData(
                                                        version.getVersion(),
                                                        version.getTitle(),
                                                        version.getStatus().name(),
                                                        version.getUpdatedAt().toString()));
                }

                return response;
        }

        /**
         * Resubmit Proposal (creates new version)
         */
        @Transactional
        public void resubmitProposal(
                        String proposalId,
                        String title,
                        String abstractText) {

                UUID proposalUUID = UUID.fromString(proposalId);

                Proposals proposal = proposalRepository.findById(proposalUUID)
                                .orElseThrow(() -> new RuntimeException("Proposal not found"));

                // Check current status - PI cannot resubmit if under active review
                ProposalVersions currentVersion = proposalVersionsRepository.findByProposalIdAndVersion(
                                proposalUUID, proposal.getCurrentVersion())
                                .orElseThrow(() -> new RuntimeException("Current version not found"));

                if (currentVersion.getStatus() == ProposalStatus.UNDER_COORDINATOR_REVIEW ||
                                currentVersion.getStatus() == ProposalStatus.UNDER_PEC_REVIEW) {
                        throw new RuntimeException(
                                        "Cannot resubmit while proposal is under active review. Please wait for the coordinator to request a revision.");
                }

                int newVersionNumber = proposal.getCurrentVersion() + 1;

                // Determine next status based on current proposal state
                ProposalStatus nextStatus;
                if (currentVersion.getStatus() == ProposalStatus.SUBMITTED
                                || currentVersion.getStatus() == ProposalStatus.RESUBMITTED) {
                        nextStatus = ProposalStatus.RESUBMITTED;
                } else if (currentVersion.getStatus() == ProposalStatus.REVISION_REQUESTED) {
                        nextStatus = ProposalStatus.UNDER_COORDINATOR_REVIEW;
                } else {
                        // Fallback for unexpected states
                        throw new RuntimeException("Cannot resubmit at this stage.");
                }

                // 1️⃣ Create new version
                ProposalVersions newVersion = ProposalVersions.builder()
                                .proposalId(proposalUUID)
                                .version(newVersionNumber)
                                .title(title)
                                .abstractText(abstractText)
                                .status(nextStatus)
                                .updatedAt(LocalDateTime.now())
                                .build();

                proposalVersionsRepository.save(newVersion);

                // 2️⃣ Update proposal current version
                proposal.setCurrentVersion(newVersionNumber);
                proposalRepository.save(proposal);
        }

        /**
         * Submit Signed DTA
         */
        @Transactional
        public DtaUploadResponse submitSignedDta(DtaUploadRequest request) throws IOException {
                String proposalId = request.getProposalId();
                MultipartFile file = request.getFile();

                UUID proposalUUID = UUID.fromString(proposalId);

                Proposals proposal = proposalRepository.findById(proposalUUID)
                                .orElseThrow(() -> new RuntimeException("Proposal not found"));

                ProposalVersions latestVersion = proposalVersionsRepository.findByProposalIdAndVersion(
                                proposalUUID, proposal.getCurrentVersion())
                                .orElseThrow(() -> new RuntimeException("Latest version not found"));

                // Only allow DTA submission if status is COORDINATOR_APPROVED
                if (latestVersion.getStatus() != ProposalStatus.COORDINATOR_APPROVED) {
                        throw new RuntimeException("DTA can only be submitted for Coordinator Approved proposals.");
                }

                // 1. Save file to local storage with a sanitized name
                String originalName = file.getOriginalFilename();
                String extension = (originalName != null && originalName.contains("."))
                                ? originalName.substring(originalName.lastIndexOf("."))
                                : ".pdf";

                String filename = proposalId + "_" + System.currentTimeMillis() + extension;
                Path path = Paths.get(uploadDir + filename);
                Files.createDirectories(path.getParent());
                Files.write(path, file.getBytes());

                // 2. Create DTA record
                ProposalDta dta = ProposalDta.builder()
                                .proposalId(proposalUUID)
                                .dtaFilePath(path.toString())
                                .versionNumber(latestVersion.getVersion())
                                .uploadedAt(LocalDateTime.now())
                                .build();
                proposalDtaRepository.save(dta);

                // 3. Update Status to DTA_SIGNED
                latestVersion.setStatus(ProposalStatus.DTA_SIGNED);
                latestVersion.setUpdatedAt(LocalDateTime.now());
                proposalVersionsRepository.save(latestVersion);

                return new DtaUploadResponse("DTA submitted and signed successfully.");
        }
}
