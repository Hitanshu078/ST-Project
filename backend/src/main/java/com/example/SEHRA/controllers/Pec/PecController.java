package com.example.SEHRA.controllers.Pec;

import com.example.SEHRA.constants.ApiEndpoints.PecEndpoints;

import com.example.SEHRA.dto.Pec.getProposalDetails.getProposalDetailsResponse;
import com.example.SEHRA.dto.Pec.submitReview.SubmitReviewRequest;
import com.example.SEHRA.dto.Pec.viewAssignedProposals.ViewAssignedProposalsResponse;
import com.example.SEHRA.dto.Pec.viewAssignedProposals.AssignedProposalDetailsData;
import com.example.SEHRA.dto.Pec.ProposalDetailsRequestDTO;

import com.example.SEHRA.entities.ProposalPecAssignment;
import com.example.SEHRA.entities.UserRole;
import com.example.SEHRA.entities.ProposalVersions;
import com.example.SEHRA.entities.Proposals;

import com.example.SEHRA.services.Pec.PecProposalService;
import com.example.SEHRA.services.Pec.PecReviewService;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(PecEndpoints.PEC_BASE)
public class PecController {

    private final PecReviewService reviewService;
    private final PecProposalService proposalService;

    public PecController(PecReviewService reviewService, PecProposalService proposalService) {
        this.reviewService = reviewService;
        this.proposalService = proposalService;
    }

    @PostMapping(PecEndpoints.SUBMIT_REVIEW)
    public ResponseEntity<String> submitReview(
            @Valid @RequestBody SubmitReviewRequest request,
            @AuthenticationPrincipal UUID currentPecId) {
            
        // Extract the role from the SecurityContext
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String roleName = authentication.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        UserRole currentRole = UserRole.valueOf(roleName);

        // Pass the securely extracted ID and Role to the service
        reviewService.submitReview(
                request.getProposalId(),
                request.getVersion(),
                currentPecId,
                currentRole,
                request.getDecision(),
                request.getRemarks()
        );

        return ResponseEntity.ok("Review submitted successfully");
    }

    @PostMapping(PecEndpoints.VIEW_ASSIGNED_PROPOSALS)
    public ResponseEntity<List<AssignedProposalDetailsData>> viewAssignedProposals(
            @AuthenticationPrincipal UUID currentPecId) {
            
        List<AssignedProposalDetailsData> response = proposalService.getAssignedProposals(currentPecId);
        // List<AssignedProposalDetailsData> response = new ArrayList<>();
        
        // for (ProposalPecAssignment assignment : assignments) {
        //     response.add(AssignedProposalDetailsData.builder()
        //             .assignmentId(assignment.getId())
        //             .proposalId(assignment.getProposalId())
        //             .pecMemberId(assignment.getPecMemberId())
        //             .assignedAt(assignment.getAssignedAt())
        //             .build());
        // }
        return ResponseEntity.ok(response);
    }

    @PostMapping(PecEndpoints.GET_PROPOSAL_DETAILS)
    public ResponseEntity<getProposalDetailsResponse> getProposalDetails(
            @Valid @RequestBody ProposalDetailsRequestDTO request) {
            
        // getProposalDetailsResponse details = proposalService.getProposalDetails(request.getProposalId());
        Proposals proposal = proposalService.getProposal(request.getProposalId());
        ProposalVersions version = proposalService.getCurrentVersion(
                request.getProposalId(),
                proposal.getCurrentVersion()
        );

        // 3️⃣ Build DTO in controller
        getProposalDetailsResponse dto = getProposalDetailsResponse.builder()
                .proposalId(proposal.getId())
                .piId(proposal.getPiId())
                .currentVersion(proposal.getCurrentVersion())
                .title(version.getTitle())
                .abstractText(version.getAbstractText())
                .status(version.getStatus())
                .createdAt(proposal.getCreatedAt())
                .updatedAt(version.getUpdatedAt())
                .build();

        return ResponseEntity.ok(dto);
    }
}
