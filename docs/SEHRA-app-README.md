<div align="center">

<br/>

# 🏥 SEHRA
### **Secure Exchange of Health Record Access**

*A full-stack, role-based health research proposal management platform designed to streamline and secure the lifecycle of clinical data access requests.*

<br/>

[![GitHub Repo](https://img.shields.io/badge/GitHub-brainCohort--datasharing--b7-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/IIITBangalore/brainCohort-datasharing-b7)
[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.0.2-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Latest-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![JWT](https://img.shields.io/badge/JWT-RSA--256-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)

<br/>

🔗 **[https://github.com/IIITBangalore/brainCohort-datasharing-b7](https://github.com/IIITBangalore/brainCohort-datasharing-b7)**

<br/>

</div>

---

## 📋 Table of Contents

- [🌟 Overview](#-overview)
- [🏗️ Architecture](#️-architecture)
- [✨ Features by Role](#-features-by-role)
- [🧩 Tech Stack](#-tech-stack)
- [📁 Project Structure](#-project-structure)
- [🗄️ Database Schema](#️-database-schema)
- [🚀 Getting Started](#-getting-started)
- [⚙️ Configuration](#️-configuration)
- [🔐 Security Model](#-security-model)
- [🔄 Proposal Lifecycle](#-proposal-lifecycle)
- [📡 API Services](#-api-services)

---

## 🌟 Overview

**SEHRA** (Secure Exchange of Health Record Access) is an enterprise-grade web platform that manages the full lifecycle of health research data access proposals. It enforces a structured, multi-stage review pipeline with clearly separated roles — ensuring compliance, traceability, and security throughout the process.

### 🎯 Core Purpose

> Researchers who need access to sensitive clinical datasets must submit a formal research proposal that passes through coordinators, expert PEC reviewers, and administrators before a Data Transfer Agreement (DTA) is issued and data access is granted.

---

## 🏗️ Architecture

SEHRA is split into **two backend microservices**, a React frontend, and a shared PostgreSQL database. The auth-service is intentionally isolated from business logic — it owns credential management exclusively.

```
                        ┌─────────────────────────────────────────┐
                        │       React Frontend (Vite + TS)         │
                        │  TanStack Router · Query · Shadcn UI     │
                        └────────────┬───────────────┬─────────────┘
                     Login/Register  │               │  API Calls + Bearer Token
                                     ▼               ▼
              ┌──────────────────────┐   ┌──────────────────────────────┐
              │    Auth Service       │   │    SEHRA Backend              │
              │  Spring Boot :8080   │   │    Spring Boot :8081          │
              │                      │   │  JWT verify · JPA · Security  │
              │  Issues RSA-256 JWT  │──▶│  (Internal API Key sync)      │
              └──────────┬───────────┘   └──────────────┬───────────────┘
                         │  User read/write              │  Business data
                         ▼                               ▼
              ┌──────────────────────────────────────────────────────────┐
              │                  PostgreSQL (Shared)                      │
              │  users · proposals · reviews · audit_logs · notifications │
              └──────────────────────────────────────────────────────────┘
```

### 🔗 Inter-Service Communication

| Flow | Protocol | Detail |
|---|---|---|
| Frontend → Auth Service | REST | Login & registration; auth-service returns RSA-256 signed JWT |
| Frontend → SEHRA Backend | REST + Bearer Token | All business API calls carry JWT in `Authorization` header |
| Auth Service → SEHRA Backend | Internal REST (API Key) | After signup, auth-service calls backend with a shared secret to sync the user profile into the backend's role tables (`pi`, `coordinators`, `pec_members`, `admins`) |
| Both Services → PostgreSQL | JDBC/JPA | Operate on separate table sets in the same database; no ORM-level cross-service joins |

---

## ✨ Features by Role

SEHRA implements a **4-role access model**, with each role having a dedicated dashboard and permission scope:

### 👤 Principal Investigator (PI)
The researcher who initiates data access requests.

| Feature | Description |
|---|---|
| 📝 **Submit Proposal** | Create and submit a research proposal with title and abstract |
| 📊 **Track Status** | Real-time tracking of proposal lifecycle (In Progress, Under Review, History) |
| ♻️ **Resubmit** | Revise and resubmit a proposal after coordinator feedback |
| 🔔 **Notifications** | Receive in-app and email notifications on status changes |
| 🗂️ **Dataset Marketplace** | Browse and search available clinical datasets |
| 📜 **Version History** | View all historical versions of their proposals |

### 🧑‍💼 Coordinator
Manages the proposal queue and delegates to expert reviewers.

| Feature | Description |
|---|---|
| 📥 **Claim Proposals** | Pick up unclaimed submitted proposals |
| 👥 **Assign PEC Members** | Select domain-expert PEC reviewers for a proposal |
| ✅ **Initial Review** | Approve, reject, or request revisions from the PI |
| 📋 **Review Stages** | Manage proposals across: Unclaimed → Needs Review → In PEC Review → Agreement → Completed |
| 📤 **DTA Management** | Handle the Data Transfer Agreement phase after PEC approval |

### 🔬 PEC Member (Protocol Evaluation Committee)
Expert reviewer who evaluates proposals assigned by coordinators.

| Feature | Description |
|---|---|
| 📖 **Review Proposals** | Access and review proposals assigned by a coordinator |
| 🗳️ **Decision** | Submit formal Approve / Reject / Request Revision decisions with remarks |
| 🔐 **Role-Scoped Access** | Can only view proposals they are explicitly assigned to |

### 🛡️ Admin
Platform super-user with full observability and control.

| Feature | Description |
|---|---|
| 👥 **User Management** | View all users across all roles with searchable, filterable interface |
| 🔓 **Access Control** | Enable or disable system access for any user |
| 🚫 **Revoke Roles** | Revoke PI, Coordinator, or PEC role assignments |
| 📊 **Review Statistics** | Monitor approval/rejection/revision stats per reviewer |
| 📄 **Proposal Oversight** | Full visibility into all proposals with detailed version and review history |
| 🔄 **Live Refresh** | Manual dashboard refresh for real-time operational monitoring |

---

## 🧩 Tech Stack

### Backend Services

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | Spring Boot 4.0.2 | Application runtime for both backend services |
| **Language** | Java 21 | Core backend language |
| **Security** | Spring Security + JJWT 0.12.x | Authentication & authorization |
| **ORM** | Spring Data JPA + Hibernate | Database interaction |
| **Database** | PostgreSQL | Persistent relational storage |
| **Boilerplate** | Lombok | Reduce Java verbosity |
| **Validation** | Spring Validation | Request payload validation |
| **Email** | Spring Mail | Email notification delivery |

### Frontend

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | React 19 + Vite 7 | UI runtime and build tool |
| **Language** | TypeScript 5.7 | Type-safe development |
| **Routing** | TanStack Router v1 | File-based, type-safe routing |
| **Data Fetching** | TanStack Query v5 | Server state, caching, and mutations |
| **Styling** | Tailwind CSS v4 | Utility-first styling |
| **Components** | Radix UI + Shadcn UI | Accessible, headless UI primitives |
| **Forms** | React Hook Form + Zod v4 | Form handling and schema validation |
| **Notifications** | Sonner | Toast notification system |
| **Icons** | Lucide React | Icon library |
| **Hosting** | Netlify | Frontend deployment target |

---

## 📁 Project Structure

```
brainCohort-datasharing-b7/
│
├── 📂 auth-service/                  # Standalone Authentication Microservice
│   ├── src/main/java/com/example/authservice/
│   │   ├── controllers/              # AuthController (login, signup)
│   │   ├── services/                 # AuthService, JwtService, PasswordService
│   │   ├── entities/                 # User, PI, Admin, Coordinator, PecMember
│   │   ├── repositories/             # Spring Data JPA repositories
│   │   ├── dto/                      # LoginRequestDTO, SignupRequestDTO, AuthResponseDTO
│   │   ├── config/                   # Spring Security configuration
│   │   └── exceptions/               # GlobalExceptionHandler
│   └── pom.xml
│
├── 📂 backend/                       # Main Application Backend (SEHRA Core)
│   ├── src/main/java/com/example/SEHRA/
│   │   ├── controllers/              # REST controllers per role (Admin, PI, Coordinator, PEC)
│   │   ├── services/
│   │   │   ├── Admin/                # AdminProposalService, AdminUserManagementService, AdminAuditService
│   │   │   ├── Coordinator/          # CoordinatorProposalService, CoordinatorPecService
│   │   │   ├── Pec/                  # PecProposalService, PecReviewService
│   │   │   ├── PI/                   # PIProposalService
│   │   │   ├── notifications/        # NotificationService
│   │   │   └── AuditService.java
│   │   ├── entities/                 # All JPA entities (Proposals, Reviews, Versions, DTA, etc.)
│   │   ├── repositories/             # Data repositories for all entities
│   │   ├── dto/                      # Request/Response DTOs per role and operation
│   │   ├── security/                 # JwtAuthFilter, JwtService
│   │   └── exceptions/               # GlobalExceptionHandler
│   ├── src/main/resources/
│   │   └── application.properties.example   # Configuration template
│   └── pom.xml
│
├── 📂 notification-service/          # Standalone Notification Microservice
│   ├── src/main/java/com/SEHRA/notification/
│   │   ├── Controller/               # NotificationController
│   │   ├── Services/                 # EmailService, InAppNotificationService, NotificationsService
│   │   ├── Security/                 # JWT + Internal API Key filter, SecurityConfig
│   │   ├── Entities/                 # Notification entity
│   │   ├── Repositories/             # NotificationRepository
│   │   └── DTO/                      # NotificationRequestDTO, NotificationResponseDTO
│   └── pom.xml
│
├── 📂 frontend/                      # React TypeScript SPA
│   ├── src/
│   │   ├── routes/                   # File-based routing (TanStack Router)
│   │   │   ├── __root.tsx            # Root layout with AuthProvider, Header, Toaster
│   │   │   ├── index.tsx             # Landing / redirect
│   │   │   ├── login/                # Login page
│   │   │   ├── signup/               # Signup page
│   │   │   ├── pi/                   # PI Dashboard, New Proposal, Proposal Details
│   │   │   ├── coordinator/          # Coordinator Dashboard
│   │   │   ├── pec/                  # PEC Dashboard
│   │   │   ├── admin/                # Admin Dashboard
│   │   │   ├── pending-verification/ # Awaiting admin approval page
│   │   │   └── unauthorized/         # Access denied page
│   │   ├── components/               # Reusable UI components (per role + shared)
│   │   ├── auth/                     # Auth context, route guards
│   │   ├── integrations/             # TanStack Query provider and devtools
│   │   └── lib/                      # Utility functions
│   └── package.json
│
├── 📄 script.sql                     # Complete PostgreSQL schema
├── 📄 SEHRA_Documentation.tex        # LaTeX technical documentation
└── 📄 .gitignore
```

---

## 🗄️ Database Schema

The PostgreSQL schema is defined in [`script.sql`](./script.sql). Key tables and their purpose:

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────────────────┐
│   users     │────▶│  pi / coordinators│    │       proposals             │
│  (base role)│     │  admins / pec_    │    │  (pi_id → pi, versioned)    │
│             │     │  members          │    └───────────┬─────────────────┘
└─────────────┘     └──────────────────┘                │
                                                         ▼
                    ┌──────────────────┐     ┌─────────────────────────────┐
                    │ proposal_reviews  │     │     proposal_versions       │
                    │ (coordinator/PEC) │     │  (title, abstract, status)  │
                    └──────────────────┘     └─────────────────────────────┘

Enums: user_role · proposal_status · review_stage · review_decision
```

| Table | Description |
|---|---|
| `users` | Base user table with UUID, email, hashed password, role, and access flag |
| `pi` / `coordinators` / `admins` / `pec_members` | Role-specific profile tables referencing `users` |
| `proposals` | One proposal per PI, tracks current version number |
| `proposal_versions` | Immutable version snapshots with title, abstract, and status |
| `proposal_reviews` | Reviews per proposal version per reviewer, with stage and decision |
| `proposal_pec_assignments` | Many-to-many: proposals ↔ PEC members |
| `proposal_coordinator_assignments` | One coordinator per proposal |
| `proposal_dta` | Data Transfer Agreement file references |
| `notifications` | In-app notification messages per user |
| `proposal_audit_logs` | Full audit trail with actor, action, role, timestamp, and JSONB metadata |

**Proposal Status Flow (correct order):**
```
                         ┌─ REVISION_REQUESTED ──▶ (PI resubmits) ──┐
                         │                                            │
SUBMITTED ──▶ UNDER_COORDINATOR_REVIEW ──▶ UNDER_PEC_REVIEW ─────────┘
                                                    │
                                          PEC_REVIEW_COMPLETED
                                                    │
                                         COORDINATOR_APPROVED
                                                    │
                         ┌─ DTA_SENT ◀─────────────┤
                         │  (PI re-uploads DTA)     │
                         └──▶ DTA_SIGNED ────▶ DATA_ACCESS_GRANTED ✅

                         REJECTED ← (Coordinator decision at any review stage)
```

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version | Notes |
|---|---|---|
| ☕ Java JDK | 21+ | Required for all backend services |
| 📦 Apache Maven | 3.9+ | Build tool (`mvnw` wrappers included) |
| 🐘 PostgreSQL | 14+ | Primary database |
| 🟢 Node.js | 18+ | For the frontend |
| 📦 npm | 9+ | Frontend package manager |

---

### 1️⃣ Clone the Repository

```bash
git clone <repository-url>
cd brainCohort-datasharing-b7
```

### 2️⃣ Set Up the Database

```bash
# Connect to your PostgreSQL instance
psql -U postgres

# Create the database
CREATE DATABASE sehra_db;
\c sehra_db

# Run the schema script
\i script.sql
```

### 3️⃣ Configure Both Backend Services

Both Spring Boot services need an `application.properties`. Copy and fill in the examples:

```bash
# Auth service
cp auth-service/src/main/resources/application.properties.example \
   auth-service/src/main/resources/application.properties

# Main backend
cp backend/src/main/resources/application.properties.example \
   backend/src/main/resources/application.properties
```

Then edit both files with your values (see [Configuration](#️-configuration)).

### 4️⃣ Start the Auth Service

```bash
cd auth-service
./mvnw spring-boot:run
# Starts on http://localhost:8080
```

### 5️⃣ Start the Main Backend

```bash
cd backend
./mvnw spring-boot:run
# Starts on http://localhost:8081
```

### 6️⃣ Start the Notification Service *(optional auxiliary)*

```bash
cd notification-service
./mvnw spring-boot:run
```

### 7️⃣ Start the Frontend

```bash
cd frontend
npm install
npm run dev
# Starts on http://localhost:3000
```

---

## ⚙️ Configuration

### Auth Service (`application.properties`)

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/sehra_db
spring.datasource.username=<db_user>
spring.datasource.password=<db_password>

# RSA private key — used to SIGN JWTs (kept only in auth-service)
jwt.private-key-path=private_key.pem
jwt.expiration-ms=86400000

# Shared secret for internal auth-service → backend call (user sync)
internal.api.key=<your_secret_key>
```

### Main Backend (`application.properties`)

```properties
server.port=8081

spring.datasource.url=jdbc:postgresql://localhost:5432/sehra_db
spring.datasource.username=<db_user>
spring.datasource.password=<db_password>
spring.jpa.hibernate.ddl-auto=update
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect

# RSA public key — used to VERIFY JWTs issued by auth-service
jwt.public-key-path=public_key.pem

# Must match the key configured in auth-service
internal.api.key=<your_secret_key>
```

### Frontend

Ensure the frontend API URLs point to the correct service ports:

```
Auth Service  →  http://localhost:8080
SEHRA Backend →  http://localhost:8081
```

> [!IMPORTANT]
> Never commit `application.properties` or `.env` files with real credentials. Both are included in `.gitignore` by default.

---

## 🔐 Security Model

SEHRA uses **RSA-256 asymmetric JWT authentication** with role-based access control:

- **Token Issuance:** The Auth Service signs JWTs with an **RSA-256 private key** (kept exclusively in auth-service).
- **Token Verification:** The SEHRA Backend verifies tokens using the corresponding **RSA-256 public key** (`public_key.pem`) — it never sees the private key.
- **User Profile Sync:** After a successful signup, the auth-service calls the SEHRA backend via an **Internal API Key** to sync the user record into the backend's role-specific tables (`pi`, `coordinators`, `pec_members`, `admins`).
- **Role Enforcement:**
  - Client-side: Route guards using `requireRole()` and `requireAuthenticated()` in TanStack Router's `beforeLoad` hooks.
  - Server-side: Spring Security's `authorizeHttpRequests` enforces role isolation at the URL path level (`/api/pi/**` → `ROLE_PI`, etc.).
- **Access Gating:** New accounts default to `access_enabled = false`. Users are redirected to `/pending-verification` until an Admin explicitly enables their account. The `JwtAuthFilter` rejects requests from disabled accounts even with a valid JWT.
- **DTA File Security:** Signed DTA files are stored under `uploads/dta/` with sanitised filenames. Only the coordinator assigned to the proposal can retrieve the file.

---

## 🔄 Proposal Lifecycle

```
         PI                   Coordinator                PEC Member
          │                        │                          │
    [Submit Proposal]              │                          │
    status: SUBMITTED              │                          │
          │────────────────────────▶                          │
          │                [Claim Proposal]                   │
          │         status: UNDER_COORDINATOR_REVIEW          │
          │                        │                          │
          │◀───────────────────────│ (optional: request       │
    [Revise & Resubmit]     REVISION_REQUESTED                │
          │────────────────────────▶                          │
          │                        │                          │
          │                [Assign PEC Members]               │
          │              status: UNDER_PEC_REVIEW ────────────▶
          │                        │               [Submit Review]
          │                        │               (Approve/Reject/Revision)
          │                        │◀──────────────────────────│
          │                 (all PECs done)                    │
          │              PEC_REVIEW_COMPLETED                  │
          │                        │
          │               [Final Decision]
          │              COORDINATOR_APPROVED
          │                        │
          │◀───────────────────────│ [DTA Template available]
    [Upload Signed DTA]            │
    status: DTA_SIGNED             │
          │────────────────────────▶
          │                [Review DTA]
          │        DATA_ACCESS_GRANTED ✅  (or DTA_SENT for revision)
```

---

## 📡 API Services

### Auth Service Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/auth/signup` | Register a new user | Public |
| `POST` | `/auth/login` | Authenticate and receive JWT | Public |

### Main Backend Endpoints (Role-Scoped)

| Prefix | Role | Operations |
|---|---|---|
| `/api/pi/**` | PI | Upload, resubmit, view proposals, view version history |
| `/api/coordinator/**` | Coordinator | Claim proposals, assign PEC, make decisions, handle DTA |
| `/api/pec/**` | PEC Member | View assigned proposals, submit reviews |
| `/api/admin/**` | Admin | User management, access control, proposal oversight, audit logs |

### Notification Service Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/notifications/send` | Send an in-app + email notification (internal) |
| `GET` | `/notifications` | Fetch notifications for authenticated user |
| `PATCH` | `/notifications/{id}/read` | Mark a notification as read |

---

## 📦 Available Scripts

### Frontend

```bash
npm run dev        # Start Vite dev server on port 3000
npm run build      # Production build
npm run preview    # Preview production build locally
npm run test       # Run Vitest unit tests
npm run lint       # Run ESLint
npm run check      # Format with Prettier + fix lint errors
```

### Backend / Auth / Notification Service

```bash
./mvnw spring-boot:run     # Run the service in development
./mvnw clean install       # Build the JAR
./mvnw test                # Run tests
```

---

<div align="center">

<br/>

**Built for secure, compliant healthcare data research**

*SEHRA — Secure Exchange of Health Record Access*

</div>
