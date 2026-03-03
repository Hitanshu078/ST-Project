package com.example.SEHRA.controllers.PI;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import com.example.SEHRA.constants.ApiEndpoints.PIEndpoints;
import com.example.SEHRA.dto.PI.uploadProposal.*;
import com.example.SEHRA.dto.PI.viewProposals.*;
import com.example.SEHRA.dto.PI.getProposalDetails.*;
import com.example.SEHRA.dto.PI.viewVersionHistory.*;
import com.example.SEHRA.dto.PI.resubmitProposal.*;
import com.example.SEHRA.services.PI.PIProposalService;

@RestController
@RequestMapping(PIEndpoints.PI_BASE)
public class PIProposalController {

    private final PIProposalService piProposalService;

    public PIProposalController(PIProposalService piProposalService) {
        this.piProposalService = piProposalService;
    }

    /** Upload Proposal */
    @PostMapping(PIEndpoints.UPLOAD_PROPOSAL)
    public ResponseEntity<UploadProposalResponse> uploadProposal(
            @RequestBody UploadProposalRequest request) {

        piProposalService.uploadProposal(
                request.getUserId(),
                request.getTitle(),
                request.getAbstractText()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new UploadProposalResponse("Proposal submitted successfully"));
    }

    /** View All Proposals */
    @GetMapping(PIEndpoints.VIEW_PROPOSALS)
    public ResponseEntity<ViewProposalsResponse> viewProposals(
            @RequestParam String userId) {

        return ResponseEntity.ok(
                new ViewProposalsResponse(
                        "Proposals fetched successfully",
                        piProposalService.getAllProposals(userId)
                )
        );
    }

    /** Get Proposal Details */
    @GetMapping(PIEndpoints.GET_PROPOSAL_DETAILS)
    public ResponseEntity<GetProposalDetailsResponse> getProposalDetails(
            @RequestParam String proposalId) {

        return ResponseEntity.ok(
                new GetProposalDetailsResponse(
                        "Proposal details fetched",
                        piProposalService.getProposalDetails(proposalId)
                )
        );
    }

    /** View Version History */
    @GetMapping(PIEndpoints.VIEW_VERSION_HISTORY)
    public ResponseEntity<ViewVersionHistoryResponse> viewVersionHistory(
            @RequestParam String proposalId) {

        return ResponseEntity.ok(
                new ViewVersionHistoryResponse(
                        "Version history fetched",
                        piProposalService.getVersionHistory(proposalId)
                )
        );
    }

    /** Resubmit Proposal */
    @PostMapping(PIEndpoints.RESUBMIT_PROPOSAL)
    public ResponseEntity<ResubmitProposalResponse> resubmitProposal(
            @RequestBody ResubmitProposalRequest request) {

        piProposalService.resubmitProposal(
                request.getProposalId(),
                request.getTitle(),
                request.getAbstractText()
        );

        return ResponseEntity.ok(
                new ResubmitProposalResponse("Proposal resubmitted successfully"));
    }
}