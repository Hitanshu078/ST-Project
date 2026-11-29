-- Test-environment schema patch (see docs/bug-reports.md, BUG-02).
--
-- script.sql declares proposal_reviews.reviewer_role as the Postgres enum `user_role`
-- with a CHECK constraint. The JPA entity (ProposalReviews.reviewerRole) maps it as a
-- plain VARCHAR(30). Hibernate's ddl-auto=update converts every other enum column to
-- varchar on startup, but fails on this one because of the CHECK constraint, so on a
-- fresh database every coordinator decision and PEC review INSERT fails with:
--   column "reviewer_role" is of type user_role but expression is of type character varying
--
-- This patch performs the same conversion the shared team database already has.
ALTER TABLE proposal_reviews DROP CONSTRAINT IF EXISTS proposal_reviews_reviewer_role_check;
ALTER TABLE proposal_reviews ALTER COLUMN reviewer_role TYPE VARCHAR(30) USING reviewer_role::text;
ALTER TABLE proposal_reviews ADD CONSTRAINT proposal_reviews_reviewer_role_check
    CHECK (reviewer_role IN ('COORDINATOR', 'PEC'));
