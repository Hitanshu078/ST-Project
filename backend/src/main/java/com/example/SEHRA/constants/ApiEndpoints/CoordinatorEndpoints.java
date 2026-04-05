package com.example.SEHRA.constants.ApiEndpoints;

public class CoordinatorEndpoints {
    public static final String BASE_URL = "/api";

    // Coordinator base
    public static final String COORDINATOR_BASE = BASE_URL + "/coordinator";

    // GET : Getting all pec members info
    public static final String GET_ALL_PEC_MEMBERS = "/getAllPecMembers";

    // Get :  Coordinator viewing proposals assigned to them
    public static final String VIEW_ASSIGNED_PROPOSALS = "/viewAssignedProposals";

    /** GET : Coordinator viewing all unclaimed proposals */
    public static final String GET_UNCLAIMED_PROPOSALS = "/getUnclaimedProposals";

    ///// Only the latest version which the coordinator claimed and is in review is seen to the coordinator
    // /** GET : Coordinator viewing a specific proposal (by ID inside the DTO). Here all the versions will get returned so no different endpoint for viewing all versions */
    // public static final String GET_PROPOSAL_DETAILS = "/getProposalDetails";

    /** POST : Coordinator assigning a proposal to a PEC reviewer */
    // public static final String ASSIGN_REVIEWER = "/assignReviewer";

    // Post : Coordinator claiming a proposal
    public static final String CLAIM_PROPOSAL = "/claimProposal";

    /** POST : Coordinator requesting for proposal revision */
    public static final String REQUEST_REVISION = "/requestRevision";

    /** POST : Coordinator rejecting a proposal */
    public static final String REJECT_PROPOSAL = "/rejectProposal";

    /** POST : Coordinator accepting a proposal */
     public static final String ACCEPT_PROPOSAL = "/acceptProposal";

    /** POST : Coordinator assigns PEC members */
    public static final String ASSIGN_PEC_MEMBERS = "/assignPECMembers";

    /** POST : Coordinator final decision on DTA */
    public static final String RECORD_DTA_DECISION = "/recordDtaDecision";

    /** GET : Coordinator fetching the DTA file */
    public static final String GET_DTA_FILE = "/dta-file/{proposalId}";
}