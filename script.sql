-- CREATE EXTENSION IF NOT EXISTS "pgcrypto";
-- CREATE TYPE user_role AS ENUM (
--     'PI',
--     'COORDINATOR',
--     'PEC',
--     'ADMIN'
-- );

-- CREATE TABLE users (
--     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
--     email VARCHAR(150) UNIQUE NOT NULL,
--     password_hash VARCHAR(255) NOT NULL,
--     role user_role NOT NULL,
--     access_enabled BOOLEAN DEFAULT TRUE,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- CREATE TABLE pi (
--     id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
--     name VARCHAR(150) NOT NULL,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );
-- CREATE TABLE coordinators (
--     id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
--     name VARCHAR(150) NOT NULL,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );
-- CREATE TABLE admins (
--     id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
--     name VARCHAR(150) NOT NULL,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );
-- CREATE TABLE pec_members (
--     id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
--     name VARCHAR(150) NOT NULL,
--     expertise_area VARCHAR(200),
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- CREATE TYPE proposal_status AS ENUM (
--     'SUBMITTED',
--     'REVISION_REQUESTED',
--     'RESUBMITTED',
--     'COORDINATOR_APPROVED',
--     'UNDER_COORDINATOR_REVIEW',
--     'UNDER_PEC_REVIEW',
--     'PEC_APPROVED',
--     'REJECTED',
--     'DTA_SENT',
--     'DTA_SIGNED',
--     'DATA_ACCESS_GRANTED'
-- );
-- CREATE TABLE proposals (
--     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
--     pi_id UUID NOT NULL REFERENCES pi(id) ON DELETE CASCADE,
--     current_version INT DEFAULT 1,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );
-- CREATE TABLE proposal_versions (
--     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
--     proposal_id UUID NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
--     version INT NOT NULL,
--     title TEXT NOT NULL,
--     abstract TEXT,
--     status proposal_status NOT NULL DEFAULT 'SUBMITTED',
--     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     UNIQUE (proposal_id, version)
-- );
-- CREATE TYPE review_decision AS ENUM (
--     'APPROVE',
--     'REJECT',
--     'REVISION'
-- );

-- CREATE TABLE proposal_reviews (
--     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

--     proposal_id UUID NOT NULL,
--     version INT NOT NULL,

--     reviewer_id UUID NOT NULL
--         REFERENCES users(id) ON DELETE CASCADE,

--     reviewer_role user_role NOT NULL
--         CHECK (reviewer_role IN ('COORDINATOR', 'PEC')),

--     decision review_decision,
--     remarks TEXT,

--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

--     UNIQUE (proposal_id, version, reviewer_id),

--     FOREIGN KEY (proposal_id, version)
--         REFERENCES proposal_versions(proposal_id, version)
--         ON DELETE CASCADE
-- );
-- CREATE TABLE proposal_pec_assignments (
--     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

--     proposal_id UUID NOT NULL
--         REFERENCES proposals(id) ON DELETE CASCADE,

--     pec_member_id UUID NOT NULL
--         REFERENCES users(id) ON DELETE CASCADE,

--     assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

--     UNIQUE (proposal_id, pec_member_id)
-- );
-- CREATE TABLE proposal_coordinator_assignments (
--     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

--     proposal_id UUID NOT NULL
--         REFERENCES proposals(id) ON DELETE CASCADE,

--     coordinator_id UUID
--         REFERENCES users(id) ON DELETE CASCADE,

--     assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

--     UNIQUE (proposal_id)
-- );

-- CREATE TABLE proposal_audit_logs (

--     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

--     proposal_id UUID NOT NULL
--         REFERENCES proposals(id) ON DELETE CASCADE,

--     action VARCHAR(50) NOT NULL,

--     performed_by UUID
--         REFERENCES users(id) ON DELETE SET NULL,

--     role user_role,

--     timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     metadata JSONB

-- STEP 1: CREATE THE DATABASE
-- Run this command first in your PostgreSQL tool (like pgAdmin or psql)
CREATE DATABASE sehra_db;


-- STEP 2: START THE BACKEND
-- Before running Step 3, you MUST start your Spring Boot backend application once.
-- Because we set `spring.jpa.hibernate.ddl-auto=update` in application.properties,
-- Spring Boot will automatically create all the necessary tables (users, pi, proposals, etc.) for you!


-- STEP 3: INSERT DUMMY DATA
-- Run this AFTER the backend has started and created the tables.
-- Make sure you are connected to the `sehra_db` database before ruining this.

-- 1. Insert some dummy users (PIs and an Admin)
INSERT INTO users (id, email, role, access_enabled, created_at)
VALUES 
('11111111-1111-1111-1111-111111111111', 'pi.smith@example.com', 'PI', true, NOW()),
('22222222-2222-2222-2222-222222222222', 'pi.jones@example.com', 'PI', true, NOW()),
('33333333-3333-3333-3333-333333333333', 'admin@example.com', 'SYSTEM_ADMIN', true, NOW());

-- 2. Insert PI details linking back to the users
INSERT INTO pi (id, user_id, name, created_at)
VALUES 
('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'Dr. Alice Smith', NOW()),
('55555555-5555-5555-5555-555555555555', '22222222-2222-2222-2222-222222222222', 'Dr. Bob Jones', NOW());

-- 3. Insert some dummy Proposals linked to the PIs
INSERT INTO proposals (id, pi_id, title, abstract_text, current_status, current_version_id, submitted_at, created_at, updated_at)
VALUES
('66666666-6666-6666-6666-666666666666', '44444444-4444-4444-4444-444444444444', 'Healthcare AI Research', 'Researching the effects of AI in modern healthcare protocols.', 'SUBMITTED', null, NOW(), NOW(), NOW()),
('77777777-7777-7777-7777-777777777777', '55555555-5555-5555-5555-555555555555', 'Neurology Data Analysis', 'Analyzing patient data for neurological degradation over 10 years.', 'DRAFT', null, null, NOW(), NOW());
