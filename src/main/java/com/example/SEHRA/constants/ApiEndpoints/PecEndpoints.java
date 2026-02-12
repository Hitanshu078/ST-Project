package com.example.SEHRA.constants.ApiEndpoints;

public class PecEndpoints {
    public static final String BASE_URL = "/api";

    // PEC base
    public static final String PEC_BASE = BASE_URL + "/pec";

    /** GET : PEC reviewer viewing all assigned proposals */
    public static final String VIEW_ASSIGNED_PROPOSALS = "/viewAssignedProposals";

    /** GET : PEC reviewer viewing a specific proposal (by ID inside the DTO) */
    public static final String GET_PROPOSAL_DETAILS = "/getProposalDetails";

    /** POST : PEC reviewer submitting review for a proposal */
    public static final String SUBMIT_REVIEW = "/submitReview";
}