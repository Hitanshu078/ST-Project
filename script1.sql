CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE TYPE user_role AS ENUM (
    'PI',
    'COORDINATOR',
    'PEC',
    'ADMIN'
);

CREATE TABLE users (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    email VARCHAR(150) UNIQUE NOT NULL,

    role user_role NOT NULL,

    is_active BOOLEAN DEFAULT TRUE,
    access_enabled BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE pi (

    id UUID PRIMARY KEY
        REFERENCES users(id) ON DELETE CASCADE,

    pi_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE coordinators (

    id UUID PRIMARY KEY
        REFERENCES users(id) ON DELETE CASCADE,

    coordinator_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE pec_members (

    id UUID PRIMARY KEY
        REFERENCES users(id) ON DELETE CASCADE,

    pec_member_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,

    expertise_area VARCHAR(200),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TYPE proposal_status AS ENUM (
    'SUBMITTED',
    'REVISION_REQUESTED',
    'RESUBMITTED',
    'COORDINATOR_APPROVED',
    'UNDER_COORDINATOR_REVIEW',
    'UNDER_PEC_REVIEW',
    'PEC_APPROVED',
    'REJECTED',
    'DTA_SENT',
    'DTA_SIGNED',
    'DATA_ACCESS_GRANTED'
);
CREATE TABLE proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    pi_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE proposal_versions (

    proposal_id UUID NOT NULL
        REFERENCES proposals(id) ON DELETE CASCADE,

    version INT NOT NULL,

    title TEXT NOT NULL,
    abstract TEXT,

    status proposal_status NOT NULL DEFAULT 'SUBMITTED',

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (proposal_id, version)
);
CREATE TYPE review_decision AS ENUM (
    'APPROVE',
    'REJECT',
    'REVISION'
);

CREATE TABLE proposal_reviews (

    proposal_id UUID NOT NULL,
    version INT NOT NULL,

    reviewer_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    reviewer_role user_role NOT NULL
        CHECK (reviewer_role IN ('COORDINATOR', 'PEC')),

    decision review_decision,
    remarks TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (proposal_id, version, reviewer_id),

    FOREIGN KEY (proposal_id, version)
        REFERENCES proposal_versions(proposal_id, version)
        ON DELETE CASCADE
);
CREATE TABLE proposal_pec_assignments (

    proposal_id UUID NOT NULL
        REFERENCES proposals(id) ON DELETE CASCADE,

    pec_member_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (proposal_id, pec_member_id)
);
CREATE TABLE proposal_coordinator_assignments (

    proposal_id UUID NOT NULL
        REFERENCES proposals(id) ON DELETE CASCADE,

    coordinator_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    is_active BOOLEAN DEFAULT TRUE,

    PRIMARY KEY (proposal_id, coordinator_id)
);
CREATE TABLE proposal_audit_logs (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    proposal_id UUID NOT NULL
        REFERENCES proposals(id) ON DELETE CASCADE,

    action VARCHAR(50) NOT NULL,

    performed_by UUID
        REFERENCES users(id) ON DELETE SET NULL,

    role user_role,

    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    metadata JSONB
);
