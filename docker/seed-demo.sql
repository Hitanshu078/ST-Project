-- Demo data for trying SEHRA by hand (not used by the automated tests).
--
--   bash:        docker compose exec -T db psql -U sehra -d sehra < docker/seed-demo.sql
--   PowerShell:  Get-Content docker/seed-demo.sql | docker compose exec -T db psql -U sehra -d sehra
--
-- Safe to run more than once: existing demo accounts/proposals are left as they are.
-- Run it after the services have started once (they add some columns on startup), and
-- again after a test run, because the test suite wipes the database.
--
-- Every demo account uses the password  Demo#1234

-- Accounts (all enabled, i.e. already "verified by admin") ------------------------------
INSERT INTO users (email, password_hash, role, access_enabled) VALUES
  ('admin@sehra.demo',       crypt('Demo#1234', gen_salt('bf', 12)), 'ADMIN',       true),
  ('pi@sehra.demo',          crypt('Demo#1234', gen_salt('bf', 12)), 'PI',          true),
  ('pi2@sehra.demo',         crypt('Demo#1234', gen_salt('bf', 12)), 'PI',          true),
  ('coordinator@sehra.demo', crypt('Demo#1234', gen_salt('bf', 12)), 'COORDINATOR', true),
  ('pec1@sehra.demo',        crypt('Demo#1234', gen_salt('bf', 12)), 'PEC',         true),
  ('pec2@sehra.demo',        crypt('Demo#1234', gen_salt('bf', 12)), 'PEC',         true),
  ('pending@sehra.demo',     crypt('Demo#1234', gen_salt('bf', 12)), 'PI',          false)
ON CONFLICT (email) DO NOTHING;

-- Role profiles (the profile id is the user id) ------------------------------------------
INSERT INTO admins (id, user_id, name)
  SELECT id, id, 'Asha Admin' FROM users WHERE email = 'admin@sehra.demo'
ON CONFLICT (id) DO NOTHING;

INSERT INTO pi (id, user_id, name)
  SELECT id, id, n.name FROM users u
  JOIN (VALUES ('pi@sehra.demo', 'Dr Priya Iyer'),
               ('pi2@sehra.demo', 'Dr Rahul Menon'),
               ('pending@sehra.demo', 'Dr Pending Person')) AS n(email, name) USING (email)
ON CONFLICT (id) DO NOTHING;

INSERT INTO coordinators (id, user_id, name)
  SELECT id, id, 'Kavya Coordinator' FROM users WHERE email = 'coordinator@sehra.demo'
ON CONFLICT (id) DO NOTHING;

INSERT INTO pec_members (id, user_id, name, expertise_area)
  SELECT id, id, n.name, n.area FROM users u
  JOIN (VALUES ('pec1@sehra.demo', 'Dr Neel Sharma', 'Neurology'),
               ('pec2@sehra.demo', 'Dr Anita Rao', 'Biostatistics')) AS n(email, name, area) USING (email)
ON CONFLICT (id) DO NOTHING;

-- Two submitted proposals waiting in the coordinator's "Unclaimed" queue ------------------
WITH demo(email, title, abstract) AS (
  VALUES
    ('pi@sehra.demo',
     'Early markers of cognitive decline in the brain cohort',
     'Retrospective analysis of anonymised MRI and cognitive-test records to identify early markers of decline.'),
    ('pi2@sehra.demo',
     'Sleep quality and memory in adults over 60',
     'Cross-sectional study linking self-reported sleep quality with memory scores in the cohort.')
), todo AS (
  SELECT u.id AS pi_id, d.title, d.abstract
  FROM demo d JOIN users u ON u.email = d.email
  WHERE NOT EXISTS (SELECT 1 FROM proposal_versions v WHERE v.title = d.title)
), p AS (
  INSERT INTO proposals (pi_id, current_version)
  SELECT pi_id, 1 FROM todo
  RETURNING id, pi_id
)
INSERT INTO proposal_versions (proposal_id, version, title, abstract, status)
SELECT p.id, 1, t.title, t.abstract, 'SUBMITTED'
FROM p JOIN todo t ON t.pi_id = p.pi_id;

SELECT u.email, u.role, u.access_enabled FROM users u WHERE u.email LIKE '%@sehra.demo' ORDER BY u.role, u.email;
