CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE TYPE proposal_status AS ENUM (
    'SUBMITTED',
    'REVISION_REQUESTED',
    'RESUBMITTED',
    'COORDINATOR_APPROVED',
    'PEC_REVIEW',
    'PEC_APPROVED',
    'REJECTED',
    'DTA_SENT',
    'DTA_SIGNED',
    'DATA_ACCESS_GRANTED'
);
CREATE TABLE pi (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pi_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE coordinators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coordinator_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE pec_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pec_member_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    expertise_area VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    pi_id UUID NOT NULL,
    title TEXT NOT NULL,
    abstract TEXT,

    status proposal_status NOT NULL DEFAULT 'SUBMITTED',
    version INT DEFAULT 1,

    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_pi
        FOREIGN KEY (pi_id)
        REFERENCES pi(id)
        ON DELETE CASCADE
);
CREATE TABLE proposal_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    proposal_id UUID NOT NULL,
    version INT NOT NULL,
    content JSONB NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_proposal
        FOREIGN KEY (proposal_id)
        REFERENCES proposals(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_version
        UNIQUE (proposal_id, version)
);
CREATE TABLE proposal_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    proposal_id UUID NOT NULL,
    reviewer_id UUID NOT NULL,

    reviewer_role VARCHAR(20) NOT NULL
        CHECK (reviewer_role IN ('COORDINATOR', 'PEC')),

    decision VARCHAR(20)
        CHECK (decision IN ('APPROVE', 'REJECT', 'REVISION')),

    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_proposal
        FOREIGN KEY (proposal_id)
        REFERENCES proposals(id)
        ON DELETE CASCADE
);
CREATE TABLE proposal_pec_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    proposal_id UUID NOT NULL UNIQUE,
    pec_member_id UUID NOT NULL,

    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_proposal
        FOREIGN KEY (proposal_id)
        REFERENCES proposals(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_pec
        FOREIGN KEY (pec_member_id)
        REFERENCES pec_members(id)
        ON DELETE CASCADE
);
CREATE TABLE proposal_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    proposal_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    performed_by UUID,
    role VARCHAR(20),

    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB,

    CONSTRAINT fk_proposal
        FOREIGN KEY (proposal_id)
        REFERENCES proposals(id)
        ON DELETE CASCADE
);

CREATE TABLE proposal_coordinator_assignments (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    proposal_id UUID NOT NULL,
    coordinator_id UUID NOT NULL,

    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- allows reassignment while preserving history
    is_active BOOLEAN DEFAULT TRUE,

    CONSTRAINT fk_proposal
        FOREIGN KEY (proposal_id)
        REFERENCES proposals(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_coordinator
        FOREIGN KEY (coordinator_id)
        REFERENCES coordinators(id)
        ON DELETE CASCADE
);
