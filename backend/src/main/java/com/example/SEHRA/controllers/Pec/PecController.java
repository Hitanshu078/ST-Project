package com.example.SEHRA.controllers.Pec;

import com.example.SEHRA.constants.ApiEndpoints.PecEndpoints;

import com.example.SEHRA.dtos.Pec.PECDetailsRequest;
import com.example.SEHRA.dtos.Pec.PecAssignedProposalDTO;
import com.example.SEHRA.dtos.Pec.ProposalDetailsDTO;
import com.example.SEHRA.dtos.Pec.ProposalDetailsRequestDTO;
import com.example.SEHRA.dtos.PecReview.SubmitReviewRequestDTO;

import com.example.SEHRA.entities.ProposalPecAssignment;

import com.example.SEHRA.services.Pec.PecProposalService;
import com.example.SEHRA.services.Pec.PecReviewService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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

    /**
     * Submit a review for a proposal
     * POST /api/pec/submitReview
     */
    @PostMapping(PecEndpoints.SUBMIT_REVIEW)
    public ResponseEntity<String> submitReview(@RequestBody SubmitReviewRequestDTO request) {
        try {
            boolean success = reviewService.submitReview(request);
            if (success) {
                return ResponseEntity.ok("Review submitted successfully");
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to submit review");
            }
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error: " + e.getMessage());
        }
    }

    /**
     * View all assigned proposals for a PEC member
     * POST /api/pec/viewAssignedProposals
     */
    @PostMapping(PecEndpoints.VIEW_ASSIGNED_PROPOSALS)
    public ResponseEntity<List<PecAssignedProposalDTO>> viewAssignedProposals(
            @RequestBody PECDetailsRequest request) {
        try {
            List<ProposalPecAssignment> assignments = proposalService.getAssignedProposals(request.getPecMemberId());

            List<PecAssignedProposalDTO> response = new ArrayList<>();
            for (ProposalPecAssignment assignment : assignments) {
                PecAssignedProposalDTO dto = PecAssignedProposalDTO.builder()
                        .assignmentId(assignment.getId())
                        .proposalId(assignment.getProposalId())
                        .pecMemberId(assignment.getPecMemberId())
                        .assignedAt(assignment.getAssignedAt())
                        .build();
                response.add(dto);
            }

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.err.println("Error fetching assigned proposals: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    /**
     * Get details of a specific proposal (Current Version Only)
     * POST /api/pec/getProposalDetails
     */
    @PostMapping(PecEndpoints.GET_PROPOSAL_DETAILS)
    public ResponseEntity<ProposalDetailsDTO> getProposalDetails(@RequestBody ProposalDetailsRequestDTO request) {
        try {
            ProposalDetailsDTO details = proposalService.getProposalDetails(request.getProposalId());
            return ResponseEntity.ok(details);
        } catch (RuntimeException e) {
            System.err.println("Error fetching proposal details: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        } catch (Exception e) {
            System.err.println("Unexpected error fetching proposal details: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }
}
