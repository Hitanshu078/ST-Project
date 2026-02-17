package com.example.SEHRA.controllers.Coordinator;

import com.example.SEHRA.constants.ApiEndpoints.CoordinatorEndpoints;
import com.example.SEHRA.dto.Coordinator.*;
import com.example.SEHRA.entities.*;
import com.example.SEHRA.services.Coordinator.CoordinatorPecService;
import com.example.SEHRA.services.Coordinator.CoordinatorProposalService;
import com.example.SEHRA.repositories.ProposalRepository;
import com.example.SEHRA.repositories.ProposalVersionsRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(CoordinatorEndpoints.COORDINATOR_BASE)
public class CoordinatorController {

    private final CoordinatorProposalService proposalService;
    private final CoordinatorPecService pecService;
    private final ProposalRepository proposalRepo;
    private final ProposalVersionsRepository versionRepo;

    public CoordinatorController(
            CoordinatorProposalService proposalService,
            CoordinatorPecService pecService,
            ProposalRepository proposalRepo,
            ProposalVersionsRepository versionRepo) {
        this.proposalService = proposalService;
        this.pecService = pecService;
        this.proposalRepo = proposalRepo;
        this.versionRepo = versionRepo;
    }

    /**
     * 1. Get all unclaimed proposals (v1, no coordinator assigned)
     * GET /api/coordinator/getUnclaimedProposals
     */
    @GetMapping(CoordinatorEndpoints.GET_UNCLAIMED_PROPOSALS)
    public ResponseEntity<List<UnclaimedProposalDTO>> getUnclaimedProposals() {
        try {
            List<Proposals> proposals = proposalService.getUnclaimedProposals();
            
            List<UnclaimedProposalDTO> response = new ArrayList<>();
            for (Proposals p : proposals) {
                UnclaimedProposalDTO dto = UnclaimedProposalDTO.builder()
                    .proposalId(p.getId())
                    .piId(p.getPiId())
                    .currentVersion(p.getCurrentVersion())
                    .createdAt(p.getCreatedAt())
                    .build();
                response.add(dto);
            }
            
            return ResponseEntity.ok(response);
            
        } 
        catch (Exception e) {
            System.err.println("Error fetching unclaimed proposals: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    /**
     * 2. Claim a proposal
     * POST /api/coordinator/claimProposal
     * Body: { "proposalId": "uuid", "coordinatorId": "uuid" }
     */
    @PostMapping(CoordinatorEndpoints.CLAIM_PROPOSAL)
    public ResponseEntity<String> claimProposal(@RequestBody ClaimProposalRequestDTO request) {
        try {
            boolean success = proposalService.claimProposal(
                request.getProposalId(), 
                request.getCoordinatorId()
            );
            
            if (success) {
                return ResponseEntity.ok("Proposal claimed successfully");
            } 
            else {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Proposal already claimed by another coordinator");
            }
            
        } 
        catch (RuntimeException e) {
            System.err.println("Error claiming proposal: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body("Error: " + e.getMessage());
        }
        catch (Exception e) {
            System.err.println("Unexpected error claiming proposal: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Internal server error");
        }
    }

    /**
     * 3. View proposals assigned to coordinator
     * GET /api/coordinator/viewAssignedProposals?coordinatorId=uuid
     */
    @GetMapping(CoordinatorEndpoints.VIEW_ASSIGNED_PROPOSALS)
    public ResponseEntity<List<AssignedProposalDTO>> getAssignedProposals(
            @RequestParam UUID coordinatorId) {
        try {
            List<ProposalCoordinatorAssignment> assignments = 
                proposalService.getMyAssignedProposals(coordinatorId);
            
            List<AssignedProposalDTO> response = new ArrayList<>();
            for (ProposalCoordinatorAssignment a : assignments) {
                AssignedProposalDTO dto = AssignedProposalDTO.builder()
                    .assignmentId(a.getId())
                    .proposalId(a.getProposalId())
                    .coordinatorId(a.getCoordinatorId())
                    .assignedAt(a.getAssignedAt())
                    .build();
                response.add(dto);
            }
            
            return ResponseEntity.ok(response);
            
        } 
        catch (Exception e) {
            System.err.println("Error fetching assigned proposals: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    // /**
    //  * 4. View a particular proposal with all versions
    //  * GET /api/coordinator/getProposalDetails?proposalId=uuid
    //  */
    // @GetMapping(CoordinatorEndpoints.GET_PROPOSAL_DETAILS)
    // public ResponseEntity<ProposalDetailsDTO> getProposalDetails(
    //         @RequestParam UUID proposalId) {
    //     try {
    //         // Get proposal
    //         Proposals proposal = proposalRepo.findById(proposalId)
    //             .orElseThrow(() -> new RuntimeException("Proposal not found"));
            
    //         // Get all versions
    //         List<ProposalVersions> versions = versionRepo.findAllVersionsByProposalId(proposalId);
            
    //         List<ProposalVersionDTO> versionDTOs = new ArrayList<>();
    //         for (ProposalVersions v : versions) {
    //             ProposalVersionDTO dto = ProposalVersionDTO.builder()
    //                 .versionId(v.getId())
    //                 .version(v.getVersion())
    //                 .title(v.getTitle())
    //                 .abstractText(v.getAbstractText())
    //                 .status(v.getStatus())
    //                 .updatedAt(v.getUpdatedAt())
    //                 .build();
    //             versionDTOs.add(dto);
    //         }
            
    //         ProposalDetailsDTO response = ProposalDetailsDTO.builder()
    //             .proposalId(proposal.getId())
    //             .piId(proposal.getPiId())
    //             .currentVersion(proposal.getCurrentVersion())
    //             .createdAt(proposal.getCreatedAt())
    //             .versions(versionDTOs)
    //             .build();
            
    //         return ResponseEntity.ok(response);
            
    //     } 
    //     catch (RuntimeException e) {
    //         System.err.println("Error fetching proposal details: " + e.getMessage());
    //         return ResponseEntity.status(HttpStatus.NOT_FOUND)
    //             .body(null);
    //     } 
    //     catch (Exception e) {
    //         System.err.println("Unexpected error fetching proposal details: " + e.getMessage());
    //         return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
    //     }
    // }

    /**
     * 5. Assign PEC members to a proposal
     * POST /api/coordinator/assignPECMembers
     * Body: { "proposalId": "uuid", "pecMemberIds": ["uuid1", "uuid2"] }
     */
    @PostMapping(CoordinatorEndpoints.ASSIGN_PEC_MEMBERS)
    public ResponseEntity<String> assignPecMembers(
            @RequestBody AssignPecMembersRequestDTO request) {
        try {
            boolean success = pecService.assignPecMembers(
                request.getProposalId(), 
                request.getPecMemberIds()
            );
            
            if (success) {
                return ResponseEntity.ok("PEC members assigned successfully");
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to assign any PEC members");
            }
            
        } 
        catch (IllegalStateException e) {
            // Wrong status - proposal not in UNDER_COORDINATOR_REVIEW
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body("Invalid proposal status: " + e.getMessage());
                
        } 
        catch (IllegalArgumentException e) {
            // Invalid arguments - empty list, etc.
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body("Invalid request: " + e.getMessage());
                
        } 
        catch (RuntimeException e) {
            System.err.println("Error assigning PEC members: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body("Error: " + e.getMessage());
                
        } 
        catch (Exception e) {
            System.err.println("Unexpected error assigning PEC members: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Internal server error");
        }
    }

    /**
     * GET /api/coordinator/getAllPecMembers
     */
    @GetMapping(CoordinatorEndpoints.GET_ALL_PEC_MEMBERS)
    public ResponseEntity<List<PecMemberDTO>> getAllPecMembers() {
        try {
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
        catch (Exception e) {
            System.err.println("Error fetching PEC members: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }
}