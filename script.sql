CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE pi (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    pi_number VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE coordinators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    coordinator_number VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,

    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pec_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    pec_member_number VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    expertise_area VARCHAR(200),

    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    application_number VARCHAR(50) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,

    pi_id UUID NOT NULL,

    status VARCHAR(50) NOT NULL
    CHECK (status IN (
        'SUBMITTED',
        'UNDER_COORDINATOR_REVIEW',
        'UNDER_PEC_REVIEW',
        'APPROVED',
        'REJECTED'
    )),

    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_pi
        FOREIGN KEY (pi_id)
        REFERENCES pi(id)
        ON DELETE CASCADE
);

CREATE TABLE application_coordinator_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    application_id UUID NOT NULL UNIQUE,
    coordinator_id UUID NOT NULL,

    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_application
        FOREIGN KEY (application_id)
        REFERENCES applications(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_coordinator
        FOREIGN KEY (coordinator_id)
        REFERENCES coordinators(id)
        ON DELETE CASCADE
);

CREATE TABLE application_pec_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    application_id UUID NOT NULL UNIQUE,
    pec_member_id UUID NOT NULL,

    review_status VARCHAR(50) DEFAULT 'PENDING',

    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_application
        FOREIGN KEY (application_id)
        REFERENCES applications(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_pec_member
        FOREIGN KEY (pec_member_id)
        REFERENCES pec_members(id)
        ON DELETE CASCADE
);
