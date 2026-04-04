package com.example.SEHRA.controllers.PI;

import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import java.io.IOException;

import com.example.SEHRA.constants.ApiEndpoints.PIEndpoints;
import com.example.SEHRA.dto.PI.uploadProposal.*;
import com.example.SEHRA.dto.PI.viewProposals.*;
import com.example.SEHRA.dto.PI.getProposalDetails.*;
import com.example.SEHRA.dto.PI.viewVersionHistory.*;
import com.example.SEHRA.dto.PI.resubmitProposal.*;
import com.example.SEHRA.dto.PI.dtaUpload.*;
import com.example.SEHRA.services.PI.PIProposalService;

import java.util.UUID;

@RestController
@RequestMapping(PIEndpoints.PI_BASE)
public class PIProposalController {

    private final PIProposalService piProposalService;

    public PIProposalController(PIProposalService piProposalService) {
        this.piProposalService = piProposalService;
    }

    @PostMapping(PIEndpoints.UPLOAD_PROPOSAL)
    public ResponseEntity<UploadProposalResponse> uploadProposal(
            @Valid @RequestBody UploadProposalRequest request,
            @AuthenticationPrincipal UUID currentUserId) {

        piProposalService.uploadProposal(
                currentUserId.toString(),
                request.getTitle(),
                request.getAbstractText()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new UploadProposalResponse("Proposal submitted successfully"));
    }

    @GetMapping(PIEndpoints.VIEW_PROPOSALS)
    public ResponseEntity<ViewProposalsResponse> viewProposals(
            @AuthenticationPrincipal UUID currentUserId) { 

        return ResponseEntity.ok(
                new ViewProposalsResponse(
                        "Proposals fetched successfully",
                        piProposalService.getAllProposals(currentUserId.toString())
                )
        );
    }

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

    // PI endpoints implicitly assume they are editing their own proposal.
    // In the future for deep security, we should enforce in the service that the PI actually owns the proposalId!
    @PostMapping(PIEndpoints.RESUBMIT_PROPOSAL)
    public ResponseEntity<ResubmitProposalResponse> resubmitProposal(
            @Valid @RequestBody ResubmitProposalRequest request) {

        piProposalService.resubmitProposal(
                request.getProposalId(),
                request.getTitle(),
                request.getAbstractText()
        );

        return ResponseEntity.ok(
                new ResubmitProposalResponse("Proposal resubmitted successfully"));
    }

    @GetMapping(PIEndpoints.DTA_TEMPLATE)
    public ResponseEntity<Resource> downloadDtaTemplate() {
        Resource resource = new ClassPathResource("static/templates/DTA_Template.pdf");
        
        // If file doesn't exist, this will naturally throw or return error. 
        // For now, let's assume the file is there or we provide a fallback.
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"DTA_Template.pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(resource);
    }

    @PostMapping(PIEndpoints.DTA_UPLOAD)
    public ResponseEntity<DtaUploadResponse> submitSignedDta(
            @ModelAttribute DtaUploadRequest request) throws IOException {
        
        return ResponseEntity.ok(piProposalService.submitSignedDta(request));
    }
}
