package com.example.SEHRA.controllers.PI;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import com.example.SEHRA.constants.ApiEndpoints.PIEndpoints;
import com.example.SEHRA.dto.PI.uploadProposal.*;
import com.example.SEHRA.dto.PI.viewProposals.*;
import com.example.SEHRA.dto.PI.getProposalDetails.*;
import com.example.SEHRA.dto.PI.viewVersionHistory.*;
import com.example.SEHRA.dto.PI.resubmitProposal.*;
import com.example.SEHRA.service.PI.PIProposalService;

@RestController
@RequestMapping(PIEndpoints.PI_BASE)
@CrossOrigin(origins = "${app.cors.allowed-origin}")
public class PIProposalController {

    @Autowired
    private PIProposalService piProposalService;

    /** Upload Proposal */
    @PostMapping(PIEndpoints.UPLOAD_PROPOSAL)
    public ResponseEntity<UploadProposalResponse> uploadProposal(
            @RequestBody UploadProposalRequest request) {

        try {
            piProposalService.uploadProposal(
                    request.getUserId(),
                    request.getTitle(),
                    request.getAbstractText()
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new UploadProposalResponse("Proposal submitted successfully"));

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new UploadProposalResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new UploadProposalResponse("Error while submitting proposal"));
        }
    }

    /** View All Proposals */
    @GetMapping(PIEndpoints.VIEW_PROPOSALS)
    public ResponseEntity<ViewProposalsResponse> viewProposals(
            @RequestParam String userId) {

        try {
            return ResponseEntity.ok(
                    new ViewProposalsResponse(
                            "Proposals fetched successfully",
                            piProposalService.getAllProposals(userId)
                    )
            );
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ViewProposalsResponse(e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ViewProposalsResponse("Error fetching proposals", null));
        }
    }

    /** Get Proposal Details */
    @GetMapping(PIEndpoints.GET_PROPOSAL_DETAILS)
    public ResponseEntity<GetProposalDetailsResponse> getProposalDetails(
            @RequestParam String proposalId) {

        try {
            return ResponseEntity.ok(
                    new GetProposalDetailsResponse(
                            "Proposal details fetched",
                            piProposalService.getProposalDetails(proposalId)
                    )
            );
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new GetProposalDetailsResponse(e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new GetProposalDetailsResponse("Error fetching proposal details", null));
        }
    }

    /** View Version History */
    @GetMapping(PIEndpoints.VIEW_VERSION_HISTORY)
    public ResponseEntity<ViewVersionHistoryResponse> viewVersionHistory(
            @RequestParam String proposalId) {

        try {
            return ResponseEntity.ok(
                    new ViewVersionHistoryResponse(
                            "Version history fetched",
                            piProposalService.getVersionHistory(proposalId)
                    )
            );
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ViewVersionHistoryResponse(e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ViewVersionHistoryResponse("Error fetching version history", null));
        }
    }

    /** Resubmit Proposal */
    @PostMapping(PIEndpoints.RESUBMIT_PROPOSAL)
    public ResponseEntity<ResubmitProposalResponse> resubmitProposal(
            @RequestBody ResubmitProposalRequest request) {

        try {
            piProposalService.resubmitProposal(
                    request.getProposalId(),
                    request.getTitle(),
                    request.getAbstractText()
            );

            return ResponseEntity.ok(
                    new ResubmitProposalResponse("Proposal resubmitted successfully"));

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ResubmitProposalResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ResubmitProposalResponse("Error while resubmitting proposal"));
        }
    }
}
