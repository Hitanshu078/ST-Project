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
import com.example.SEHRA.services.notifications.NotificationService;
import com.example.SEHRA.services.AuditService;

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

        @Autowired
        private ProposalReviewRepository proposalReviewRepository;

        @Autowired
        private NotificationService notificationService;

        @Autowired
        private AuditService auditService;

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

                auditService.log(proposal.getId(), "PROPOSAL_SUBMITTED", userUUID, UserRole.PI,
                                String.format("{\"version\": 1, \"title\": \"%s\", \"abstractText\": \"%s\"}",
                                                escJson(title), escJson(abstractText)));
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
                        ProposalVersions latestVersion = proposalVersionsRepository
                                        .findByProposalIdAndVersion(
                                                        proposal.getId(),
                                                        proposal.getCurrentVersion())
                                        .orElse(null);

                        String status = (latestVersion != null) ? latestVersion.getStatus().name() : "UNKNOWN";
                        String title = (latestVersion != null) ? latestVersion.getTitle() : "No Title Found";

                        // Fetch latest Coordinator remark for the current version
                        String coordRemark = proposalReviewRepository
                                        .findByProposalIdAndVersion(proposal.getId(), proposal.getCurrentVersion())
                                        .stream()
                                        .filter(r -> r.getReviewerRole() == UserRole.COORDINATOR)
                                        .sorted((r1, r2) -> r2.getCreatedAt().compareTo(r1.getCreatedAt()))
                                        .findFirst()
                                        .map(ProposalReviews::getRemarks)
                                        .orElse(null);

                        response.add(ProposalData.builder()
                                        .proposalId(proposal.getId())
                                        .currentVersion(proposal.getCurrentVersion())
                                        .title(title)
                                        .status(status)
                                        .createdAt(proposal.getCreatedAt().toString())
                                        .latestCoordinatorRemark(coordRemark)
                                        .build());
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

                String coordRemark = proposalReviewRepository
                                .findByProposalIdAndVersion(proposal.getId(), proposal.getCurrentVersion())
                                .stream()
                                .filter(r -> r.getReviewerRole() == UserRole.COORDINATOR)
                                .sorted((r1, r2) -> r2.getCreatedAt().compareTo(r1.getCreatedAt()))
                                .findFirst()
                                .map(ProposalReviews::getRemarks)
                                .orElse(null);

                return ProposalDetailsData.builder()
                                .proposalId(proposal.getId())
                                .version(version.getVersion())
                                .title(version.getTitle())
                                .abstractText(version.getAbstractText())
                                .status(version.getStatus().name())
                                .updatedAt(version.getUpdatedAt().toString())
                                .coordinatorRemark(coordRemark)
                                .build();
        }

        /**
         * View Version History
         */
        public List<VersionHistoryData> getVersionHistory(String proposalId) {

                UUID proposalUUID = UUID.fromString(proposalId);

                List<ProposalVersions> versions = proposalVersionsRepository.findAllVersionsByProposalId(proposalUUID);

                List<VersionHistoryData> response = new ArrayList<>();

                for (ProposalVersions v : versions) {
                        String coordRemark = proposalReviewRepository
                                        .findByProposalIdAndVersion(proposalUUID, v.getVersion())
                                        .stream()
                                        .filter(r -> r.getReviewerRole() == UserRole.COORDINATOR)
                                        .sorted((r1, r2) -> r2.getCreatedAt().compareTo(r1.getCreatedAt()))
                                        .findFirst()
                                        .map(ProposalReviews::getRemarks)
                                        .orElse(null);

                        response.add(VersionHistoryData.builder()
                                        .version(v.getVersion())
                                        .title(v.getTitle())
                                        .status(v.getStatus().name())
                                        .updatedAt(v.getUpdatedAt().toString())
                                        .coordinatorRemark(coordRemark)
                                        .build());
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
                        notificationService.notifyCoordinator(proposalUUID, "Proposal Resubmitted",
                                        "Proposal has been resubmitted by PI for" + title, false, true);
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

                PI pi = piRepository.findById(proposal.getPiId())
                                .orElseThrow(() -> new RuntimeException("PI not found"));
                auditService.log(proposalUUID, "PROPOSAL_RESUBMITTED", pi.getUserId(), UserRole.PI,
                                String.format("{\"version\": %d, \"title\": \"%s\", \"abstractText\": \"%s\"}",
                                                newVersionNumber, escJson(title), escJson(abstractText)));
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

                // Only allow DTA submission if status is COORDINATOR_APPROVED or DTA_SENT
                // (agreement revision)
                if (latestVersion.getStatus() != ProposalStatus.COORDINATOR_APPROVED &&
                                latestVersion.getStatus() != ProposalStatus.DTA_SENT) {
                        throw new RuntimeException(
                                        "DTA can only be submitted for Approved proposals or Agreement Revision requests.");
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
                notificationService.notifyCoordinator(proposalUUID, "DTA Signed",
                                "DTA has been signed by PI for proposal " + latestVersion.getTitle(), false, true);

                PI pi = piRepository.findById(proposal.getPiId())
                                .orElseThrow(() -> new RuntimeException("PI not found"));
                auditService.log(proposalUUID, "DTA_SIGNED", pi.getUserId(), UserRole.PI,
                                String.format("{\"version\": %d}", latestVersion.getVersion()));

                return new DtaUploadResponse("DTA submitted and signed successfully.");
        }

        private String escJson(String value) {
                if (value == null) return "";
                return value.replace("\\", "\\\\").replace("\"", "\\\"");
        }
}
