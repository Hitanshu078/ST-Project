package com.example.SEHRA.controllers.Admin;

import com.example.SEHRA.constants.ApiEndpoints.AdminEndpoints;
import com.example.SEHRA.dto.Admin.getAuditLogs.AuditLogDTO;
import com.example.SEHRA.dto.Admin.getAllCoordinators.CoordinatorSummaryDTO;
import com.example.SEHRA.dto.Admin.getAllPecMembers.PecMemberSummaryDTO;
import com.example.SEHRA.dto.Admin.getAllPIs.PISummaryDTO;
import com.example.SEHRA.dto.Admin.getAllUsers.UserSummaryDTO;
import com.example.SEHRA.dto.Admin.getAllProposals.ProposalSummaryDTO;
import com.example.SEHRA.dto.Admin.getCoordinatorReviewStats.CoordinatorReviewStatsDTO;
import com.example.SEHRA.dto.Admin.getPecReviewStats.PecReviewStatsDTO;
import com.example.SEHRA.dto.Admin.getProposalDetails.ProposalDetailsAdminDTO;
import com.example.SEHRA.dto.Admin.setUserAccess.SetUserAccessRequestDTO;
import com.example.SEHRA.services.Admin.AdminAuditService;
import com.example.SEHRA.services.Admin.AdminProposalService;
import com.example.SEHRA.services.Admin.AdminUserManagementService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(AdminEndpoints.ADMIN_BASE)
public class AdminController {

    private final AdminUserManagementService userManagementService;
    private final AdminAuditService auditService;
    private final AdminProposalService proposalService;

    public AdminController(AdminUserManagementService userManagementService,
                           AdminAuditService auditService,
                           AdminProposalService proposalService) {
        this.userManagementService = userManagementService;
        this.auditService = auditService;
        this.proposalService = proposalService;
    }

    // -------------------------------------------------------------------------
    // User overview
    // -------------------------------------------------------------------------

    /**
     * GET /api/admin/getAllUsers
     * Returns all non-admin users (PI, COORDINATOR, PEC) with their access status.
     */
    @GetMapping(AdminEndpoints.GET_ALL_USERS)
    public ResponseEntity<List<UserSummaryDTO>> getAllUsers(
            @AuthenticationPrincipal UUID currentAdminId) {

        List<UserSummaryDTO> users = userManagementService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    /**
     * GET /api/admin/getAllPIs
     * Returns all PI users with their profile and access details.
     */
    @GetMapping(AdminEndpoints.GET_ALL_PIS)
    public ResponseEntity<List<PISummaryDTO>> getAllPIs(
            @AuthenticationPrincipal UUID currentAdminId) {

        List<PISummaryDTO> pis = userManagementService.getAllPIs();
        return ResponseEntity.ok(pis);
    }

    /**
     * GET /api/admin/getAllCoordinators
     * Returns all coordinator users with their profile and access details.
     */
    @GetMapping(AdminEndpoints.GET_ALL_COORDINATORS)
    public ResponseEntity<List<CoordinatorSummaryDTO>> getAllCoordinators(
            @AuthenticationPrincipal UUID currentAdminId) {

        List<CoordinatorSummaryDTO> coordinators = userManagementService.getAllCoordinators();
        return ResponseEntity.ok(coordinators);
    }

    /**
     * GET /api/admin/getAllPecMembers
     * Returns all PEC member users with their profile and access details.
     */
    @GetMapping(AdminEndpoints.GET_ALL_PEC_MEMBERS)
    public ResponseEntity<List<PecMemberSummaryDTO>> getAllPecMembers(
            @AuthenticationPrincipal UUID currentAdminId) {

        List<PecMemberSummaryDTO> pecMembers = userManagementService.getAllPecMembers();
        return ResponseEntity.ok(pecMembers);
    }

    // -------------------------------------------------------------------------
    // Review statistics
    // -------------------------------------------------------------------------

    /**
     * GET /api/admin/getPecReviewStats
     * Returns approve/reject/revision counts per PEC member.
     */
    @GetMapping(AdminEndpoints.GET_PEC_REVIEW_STATS)
    public ResponseEntity<List<PecReviewStatsDTO>> getPecReviewStats(
            @AuthenticationPrincipal UUID currentAdminId) {

        List<PecReviewStatsDTO> stats = userManagementService.getPecReviewStats();
        return ResponseEntity.ok(stats);
    }

    /**
     * GET /api/admin/getCoordinatorReviewStats
     * Returns approve/reject/revision counts per coordinator.
     */
    @GetMapping(AdminEndpoints.GET_COORDINATOR_REVIEW_STATS)
    public ResponseEntity<List<CoordinatorReviewStatsDTO>> getCoordinatorReviewStats(
            @AuthenticationPrincipal UUID currentAdminId) {

        List<CoordinatorReviewStatsDTO> stats = userManagementService.getCoordinatorReviewStats();
        return ResponseEntity.ok(stats);
    }

    // -------------------------------------------------------------------------
    // Access management
    // -------------------------------------------------------------------------

    /**
     * POST /api/admin/setUserAccess
     * Enables or disables any non-admin user's access.
     * Body: { "userId": "uuid", "accessEnabled": true/false }
     */
    @PostMapping(AdminEndpoints.SET_USER_ACCESS)
    public ResponseEntity<String> setUserAccess(
            @Valid @RequestBody SetUserAccessRequestDTO request,
            @AuthenticationPrincipal UUID currentAdminId) {

        userManagementService.setUserAccess(request.getUserId(), request.getAccessEnabled());
        String status = request.getAccessEnabled() ? "enabled" : "disabled";
        return ResponseEntity.ok("User access " + status + " successfully");
    }

    /**
     * POST /api/admin/revokePI
     * Revokes access for a PI account.
     * Body: { "userId": "uuid" }
     */
    @PostMapping(AdminEndpoints.REVOKE_PI)
    public ResponseEntity<String> revokePI(
            @Valid @RequestBody com.example.SEHRA.dto.Admin.revokePI.RevokeAccountRequestDTO request,
            @AuthenticationPrincipal UUID currentAdminId) {

        userManagementService.revokePI(request.getUserId());
        return ResponseEntity.ok("PI account access revoked successfully");
    }

    /**
     * POST /api/admin/revokeCoordinator
     * Revokes access for a coordinator account.
     * Body: { "userId": "uuid" }
     */
    @PostMapping(AdminEndpoints.REVOKE_COORDINATOR)
    public ResponseEntity<String> revokeCoordinator(
            @Valid @RequestBody com.example.SEHRA.dto.Admin.revokeCoordinator.RevokeAccountRequestDTO request,
            @AuthenticationPrincipal UUID currentAdminId) {

        userManagementService.revokeCoordinator(request.getUserId());
        return ResponseEntity.ok("Coordinator account access revoked successfully");
    }

    /**
     * POST /api/admin/revokePecMember
     * Revokes access for a PEC member account.
     * Body: { "userId": "uuid" }
     */
    @PostMapping(AdminEndpoints.REVOKE_PEC_MEMBER)
    public ResponseEntity<String> revokePecMember(
            @Valid @RequestBody com.example.SEHRA.dto.Admin.revokePecMember.RevokeAccountRequestDTO request,
            @AuthenticationPrincipal UUID currentAdminId) {

        userManagementService.revokePecMember(request.getUserId());
        return ResponseEntity.ok("PEC member account access revoked successfully");
    }

    // -------------------------------------------------------------------------
    // Audit logs
    // -------------------------------------------------------------------------

    /**
     * GET /api/admin/getProposalAuditLogs?proposalId={uuid}
     * Returns the full audit trail for a single proposal (timestamp ASC).
     */
    @GetMapping(AdminEndpoints.GET_PROPOSAL_AUDIT_LOGS)
    public ResponseEntity<List<AuditLogDTO>> getProposalAuditLogs(
            @RequestParam UUID proposalId,
            @AuthenticationPrincipal UUID currentAdminId) {

        List<AuditLogDTO> logs = auditService.getAuditLogsForProposal(proposalId);
        return ResponseEntity.ok(logs);
    }

    /**
     * GET /api/admin/getAllAuditLogs
     * Returns all audit log entries across all proposals (timestamp DESC).
     */
    @GetMapping(AdminEndpoints.GET_ALL_AUDIT_LOGS)
    public ResponseEntity<List<AuditLogDTO>> getAllAuditLogs(
            @AuthenticationPrincipal UUID currentAdminId) {

        List<AuditLogDTO> logs = auditService.getAllAuditLogs();
        return ResponseEntity.ok(logs);
    }

    // -------------------------------------------------------------------------
    // Proposal overview
    // -------------------------------------------------------------------------

    /**
     * GET /api/admin/getAllProposals
     * Returns a summary of all proposals (title, status, PI, coordinator).
     */
    @GetMapping(AdminEndpoints.GET_ALL_PROPOSALS)
    public ResponseEntity<List<ProposalSummaryDTO>> getAllProposals(
            @AuthenticationPrincipal UUID currentAdminId) {

        List<ProposalSummaryDTO> proposals = proposalService.getAllProposals();
        return ResponseEntity.ok(proposals);
    }

    /**
     * GET /api/admin/getProposalDetails?proposalId={uuid}
     * Returns the full details for a single proposal: all versions, all reviews.
     */
    @GetMapping(AdminEndpoints.GET_PROPOSAL_DETAILS)
    public ResponseEntity<ProposalDetailsAdminDTO> getProposalDetails(
            @RequestParam UUID proposalId,
            @AuthenticationPrincipal UUID currentAdminId) {

        ProposalDetailsAdminDTO details = proposalService.getProposalDetails(proposalId);
        return ResponseEntity.ok(details);
    }
}
