package com.example.SEHRA.constants.ApiEndpoints;

public class PIEndpoints {
    public static final String BASE_URL = "/api";

    // PI base
    public static final String PI_BASE = BASE_URL + "/pi";

    /** POST : PI adding/uploading a proposal */
    public static final String UPLOAD_PROPOSAL = "/uploadProposal";

    /** GET : PI viewing all his/her proposals */
    public static final String VIEW_PROPOSALS = "/viewProposals";

    /** GET : PI viewing a specific proposal (by ID inside the DTO) */
    public static final String GET_PROPOSAL_DETAILS = "/getProposalDetails";

    /** GET : PI viewing all of proposal version history (by ID iside the DTO)*/
    public static final String VIEW_VERSION_HISTORY = "/viewVersionHistory";

    /** POST : PI resubmitting the revised proposal */
    public static final String RESUBMIT_PROPOSAL = "/resubmitProposal";

    /** GET : PI downloading the DTA template */
    public static final String DTA_TEMPLATE = "/dta/template";

    /** POST : PI submitting signed DTA */
    public static final String DTA_UPLOAD = "/dta/upload";
}
