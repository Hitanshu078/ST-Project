package com.example.SEHRA.constants.ApiEndpoints;

public class AdminEndpoints {

    public static final String BASE_URL = "/api";

    public static final String ADMIN_BASE = BASE_URL + "/admin";

    // User overview
    public static final String GET_ALL_USERS = "/getAllUsers";
    public static final String GET_ALL_PIS = "/getAllPIs";
    public static final String GET_ALL_COORDINATORS = "/getAllCoordinators";
    public static final String GET_ALL_PEC_MEMBERS = "/getAllPecMembers";

    // Review statistics
    public static final String GET_PEC_REVIEW_STATS = "/getPecReviewStats";
    public static final String GET_COORDINATOR_REVIEW_STATS = "/getCoordinatorReviewStats";

    // Access management
    public static final String SET_USER_ACCESS = "/setUserAccess";
    public static final String REVOKE_PI = "/revokePI";
    public static final String REVOKE_COORDINATOR = "/revokeCoordinator";
    public static final String REVOKE_PEC_MEMBER = "/revokePecMember";

    // Audit logs
    public static final String GET_PROPOSAL_AUDIT_LOGS = "/getProposalAuditLogs";
    public static final String GET_ALL_AUDIT_LOGS = "/getAllAuditLogs";

    // Proposal overview
    public static final String GET_ALL_PROPOSALS = "/getAllProposals";
    public static final String GET_PROPOSAL_DETAILS = "/getProposalDetails";
}
