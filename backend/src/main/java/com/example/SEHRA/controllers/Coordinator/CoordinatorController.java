package com.example.SEHRA.controllers.Coordinator;

import com.example.SEHRA.constants.ApiEndpoints.CoordinatorEndpoints;

import com.example.SEHRA.dto.Coordinator.assignPecMembers.AssignPecMembersRequestDTO;
import com.example.SEHRA.dto.Coordinator.assignPecMembers.AssignPecMembersResponseDTO;
import com.example.SEHRA.dto.Coordinator.claimProposal.ClaimProposalRequestDTO;
import com.example.SEHRA.dto.Coordinator.claimProposal.ClaimProposalResponseDTO;
import com.example.SEHRA.dto.Coordinator.dtaDecision.DtaDecisionRequestDTO;
import com.example.SEHRA.dto.Coordinator.dtaDecision.DtaDecisionResponseDTO;
import com.example.SEHRA.dto.Coordinator.getAssignedProposals.AssignedProposalDTO;
import com.example.SEHRA.dto.Coordinator.getAssignedProposals.CoordinatorRemarkData;
import com.example.SEHRA.dto.Coordinator.getAssignedProposals.PecFeedbackData;
import com.example.SEHRA.dto.Coordinator.getPECMembers.PecMemberDTO;
import com.example.SEHRA.dto.Coordinator.reviewDecision.ReviewDecisionRequestDTO;
import com.example.SEHRA.dto.Coordinator.reviewDecision.ReviewDecisionResponseDTO;
import com.example.SEHRA.dto.Coordinator.unclaimedProposals.UnclaimedProposalDTO;
import com.example.SEHRA.entities.*;
import com.example.SEHRA.services.Coordinator.CoordinatorPecService;
import com.example.SEHRA.services.Coordinator.CoordinatorProposalService;
import com.example.SEHRA.repositories.PecMemberRepository;
import com.example.SEHRA.repositories.ProposalReviewRepository;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.Files;
import jakarta.validation.Valid;

@RestController
@RequestMapping(CoordinatorEndpoints.COORDINATOR_BASE)
public class CoordinatorController {

        private final CoordinatorProposalService proposalService;
        private final CoordinatorPecService pecService;
        private final PecMemberRepository pecMemberRepository;
        private final ProposalReviewRepository reviewRepository;

        public CoordinatorController(
                        CoordinatorProposalService proposalService,
                        CoordinatorPecService pecService,
                        PecMemberRepository pecMemberRepository,
                        ProposalReviewRepository reviewRepository) {
                this.proposalService = proposalService;
                this.pecService = pecService;
                this.pecMemberRepository = pecMemberRepository;
                this.reviewRepository = reviewRepository;
        }

        /**
         * 1. Get all unclaimed proposals (v1, no coordinator assigned)
         * GET /api/coordinator/getUnclaimedProposals
         */
        @GetMapping(CoordinatorEndpoints.GET_UNCLAIMED_PROPOSALS)
        public ResponseEntity<List<UnclaimedProposalDTO>> getUnclaimedProposals() {

                List<Proposals> proposals = proposalService.getUnclaimedProposals();
                List<UnclaimedProposalDTO> response = new ArrayList<>();
                for (Proposals p : proposals) {
                        // Fetch metadata from the latest version
                        ProposalVersions v = proposalService.getLatestVersion(p.getId(), p.getCurrentVersion());

                        UnclaimedProposalDTO dto = UnclaimedProposalDTO.builder()
                                        .proposalId(p.getId())
                                        .piId(p.getPiId())
                                        .title(v.getTitle())
                                        .abstractText(v.getAbstractText())
                                        .currentVersion(p.getCurrentVersion())
                                        .createdAt(p.getCreatedAt())
                                        .build();
                        response.add(dto);
                }
                return ResponseEntity.ok(response);

        }

        /**
         * 2. Claim a proposal
         * POST /api/coordinator/claimProposal
         * Body: { "proposalId": "uuid" }
         */
        @PostMapping(CoordinatorEndpoints.CLAIM_PROPOSAL)
        public ResponseEntity<ClaimProposalResponseDTO> claimProposal(
                        @Valid @RequestBody ClaimProposalRequestDTO request,
                        @AuthenticationPrincipal UUID currentCoordinatorId) {

                proposalService.claimProposal(
                                request.getProposalId(),
                                currentCoordinatorId);

                ClaimProposalResponseDTO response = ClaimProposalResponseDTO.builder()
                                .message("Proposal claimed successfully")
                                .proposalId(request.getProposalId().toString())
                                .build();

                return ResponseEntity.ok(response);
        }

        /**
         * 3. View proposals assigned to coordinator
         * GET /api/coordinator/viewAssignedProposals
         */
        @GetMapping(CoordinatorEndpoints.VIEW_ASSIGNED_PROPOSALS)
        public ResponseEntity<List<AssignedProposalDTO>> getAssignedProposals(
                        @AuthenticationPrincipal UUID currentCoordinatorId) {

                List<ProposalCoordinatorAssignment> assignments = proposalService
                                .getMyAssignedProposals(currentCoordinatorId);
                List<AssignedProposalDTO> response = new ArrayList<>();

                for (ProposalCoordinatorAssignment a : assignments) {
                        // Fetch proposal metadata for the UI
                        try {
                                Proposals p = proposalService.getProposalById(a.getProposalId());
                                ProposalVersions v = proposalService.getLatestVersion(a.getProposalId(),
                                                p.getCurrentVersion());

                                // Fetch existing PEC assignments for this proposal
                                List<ProposalPecAssignment> pecAssignments = pecService
                                                .getPecAssignmentsForProposal(a.getProposalId());
                                // Fetch detailed feedback for each PEC assignment
                                List<PecFeedbackData> feedbacks = new ArrayList<>();
                                for (ProposalPecAssignment ppa : pecAssignments) {
                                        String name = pecMemberRepository.findById(ppa.getPecMemberId())
                                                        .map(PecMember::getName)
                                                        .orElse("Unknown");

                                        // Fetch PEC review for the CURRENT version (always DECISION_STAGE for PEC)
                                        Optional<ProposalReviews> review = reviewRepository
                                                        .findByProposalIdAndVersionAndReviewerIdAndReviewStage(
                                                                        a.getProposalId(),
                                                                        p.getCurrentVersion(),
                                                                        ppa.getPecMemberId(),
                                                                        ReviewStages.DECISION_STAGE);

                                        feedbacks.add(PecFeedbackData.builder()
                                                        .pecMemberId(ppa.getPecMemberId())
                                                        .pecMemberName(name)
                                                        .decision(review.map(r -> r.getDecision().name()).orElse(null))
                                                        .remarks(review.map(ProposalReviews::getRemarks).orElse(null))
                                                        .build());
                                }
                                List<UUID> pecMemberIds = feedbacks.stream()
                                                .map(PecFeedbackData::getPecMemberId)
                                                .toList();
                                // Fetch COORDINATOR history for this proposal
                                List<ProposalReviews> coordReviews = reviewRepository
                                                .findAllByProposalIdOrderByVersionAsc(a.getProposalId())
                                                .stream()
                                                .filter(r -> r.getReviewerRole() == UserRole.COORDINATOR)
                                                .toList();

                                List<CoordinatorRemarkData> coordRemarks = coordReviews.stream()
                                                .map(r -> CoordinatorRemarkData.builder()
                                                                .version(r.getVersion())
                                                                .stage(r.getReviewStage().name())
                                                                .decision(r.getDecision() != null ? r.getDecision().name() : null)
                                                                .remarks(r.getRemarks())
                                                                .createdAt(r.getCreatedAt().toString())
                                                                .build())
                                                .toList();

                                AssignedProposalDTO dto = AssignedProposalDTO.builder()
                                                .assignmentId(a.getId())
                                                .proposalId(a.getProposalId())
                                                .coordinatorId(a.getCoordinatorId())
                                                .title(v.getTitle())
                                                .abstractText(v.getAbstractText())
                                                .status(v.getStatus().name())
                                                .currentVersion(p.getCurrentVersion())
                                                .assignedPecMemberIds(pecMemberIds)
                                                .pecFeedbacks(feedbacks)
                                                .coordinatorRemarks(coordRemarks)
                                                .assignedAt(a.getAssignedAt())
                                                .build();
                                response.add(dto);
                        } catch (Exception e) {
                                // Skip if proposal not found (edge case)
                                System.err.println("Warning: Could not fetch metadata for assigned proposal "
                                                + a.getProposalId());
                        }
                }
                return ResponseEntity.ok(response);
        }

        /**
         * 5. Assign PEC members to a proposal
         * POST /api/coordinator/assignPECMembers
         * Body: { "proposalId": "uuid", "pecMemberIds": ["uuid1", "uuid2"] }
         */
        @PostMapping(CoordinatorEndpoints.ASSIGN_PEC_MEMBERS)
        public ResponseEntity<AssignPecMembersResponseDTO> assignPecMembers(
                        @Valid @RequestBody AssignPecMembersRequestDTO request) {

                pecService.assignPecMembers(
                                request.getProposalId(),
                                request.getPecMemberIds());

                AssignPecMembersResponseDTO response = AssignPecMembersResponseDTO.builder()
                                .message("PEC members assigned successfully")
                                .build();

                return ResponseEntity.ok(response);
        }

        /**
         * GET /api/coordinator/getAllPecMembers
         */
        @GetMapping(CoordinatorEndpoints.GET_ALL_PEC_MEMBERS)
        public ResponseEntity<List<PecMemberDTO>> getAllPecMembers() {

                List<PecMember> pecMembers = pecService.getAllPecMembers();
                List<PecMemberDTO> response = new ArrayList<>();
                for (PecMember pm : pecMembers) {
                        PecMemberDTO dto = PecMemberDTO.builder()
                                        .pecMemberId(pm.getId())
                                        .userId(pm.getUserId())
                                        .name(pm.getName())
                                        .expertiseArea(pm.getExpertiseArea())
                                        .build();
                        response.add(dto);
                }
                return ResponseEntity.ok(response);

        }

        /**
         * 6. Coordinator final decision: Approve
         */
        @PostMapping(CoordinatorEndpoints.ACCEPT_PROPOSAL)
        public ResponseEntity<ReviewDecisionResponseDTO> acceptProposal(
                        @Valid @RequestBody ReviewDecisionRequestDTO request,
                        @AuthenticationPrincipal UUID currentCoordinatorId) {

                proposalService.recordCoordinatorDecision(
                                request.getProposalId(),
                                currentCoordinatorId,
                                ReviewDecision.APPROVE,
                                request.getRemarks());

                return ResponseEntity.ok(new ReviewDecisionResponseDTO("Proposal approved successfully"));
        }

        /**
         * 7. Coordinator final decision: Reject
         */
        @PostMapping(CoordinatorEndpoints.REJECT_PROPOSAL)
        public ResponseEntity<ReviewDecisionResponseDTO> rejectProposal(
                        @Valid @RequestBody ReviewDecisionRequestDTO request,
                        @AuthenticationPrincipal UUID currentCoordinatorId) {

                proposalService.recordCoordinatorDecision(
                                request.getProposalId(),
                                currentCoordinatorId,
                                ReviewDecision.REJECT,
                                request.getRemarks());

                return ResponseEntity.ok(new ReviewDecisionResponseDTO("Proposal rejected successfully"));
        }

        /**
         * 8. Coordinator final decision: Request Revision
         */
        @PostMapping(CoordinatorEndpoints.REQUEST_REVISION)
        public ResponseEntity<ReviewDecisionResponseDTO> requestRevision(
                        @Valid @RequestBody ReviewDecisionRequestDTO request,
                        @AuthenticationPrincipal UUID currentCoordinatorId) {

                proposalService.recordCoordinatorDecision(
                                request.getProposalId(),
                                currentCoordinatorId,
                                ReviewDecision.REVISION,
                                request.getRemarks());

                return ResponseEntity.ok(new ReviewDecisionResponseDTO("Revision requested successfully"));
        }

        /**
         * 9. Coordinator final decision on DTA
         */
        @PostMapping(CoordinatorEndpoints.RECORD_DTA_DECISION)
        public ResponseEntity<DtaDecisionResponseDTO> dtaDecision(
                        @Valid @RequestBody DtaDecisionRequestDTO request,
                        @AuthenticationPrincipal UUID currentCoordinatorId) {

                String msg = proposalService.recordDtaDecision(
                                request.getProposalId(),
                                request.getRemarks(),
                                request.getDecision(),
                                currentCoordinatorId);

                return ResponseEntity.ok(new DtaDecisionResponseDTO(msg));
        }

        /**
         * 10. Serve DTA File
         */
        @GetMapping(CoordinatorEndpoints.GET_DTA_FILE)
        public ResponseEntity<Resource> getDtaFile(
                        @PathVariable UUID proposalId,
                        @AuthenticationPrincipal UUID currentCoordinatorId) {

                // Ownership check
                if (!proposalService.isProposalClaimedBy(proposalId, currentCoordinatorId)) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
                }

                Optional<ProposalDta> dta = proposalService.getProposalDta(proposalId);
                if (dta.isEmpty()) {
                        return ResponseEntity.notFound().build();
                }

                try {
                        Path filePath = Paths.get(dta.get().getDtaFilePath());
                        Resource resource = new UrlResource(filePath.toUri());

                        if (resource.exists()) {
                                String contentType = Files.probeContentType(filePath);
                                if (contentType == null)
                                        contentType = "application/pdf";

                                return ResponseEntity.ok()
                                                .contentType(MediaType.parseMediaType(contentType))
                                                .header(HttpHeaders.CONTENT_DISPOSITION,
                                                                "inline; filename=\"" + resource.getFilename() + "\"")
                                                .body(resource);
                        } else {
                                return ResponseEntity.notFound().build();
                        }
                } catch (Exception e) {
                        return ResponseEntity.internalServerError().build();
                }
        }
}
