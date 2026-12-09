# Stage 00 — Local Development

## 1. Objective

Establish a reproducible local application baseline before introducing AWS infrastructure.

## 2. Architecture

The Plant Care application runs as a Node.js process on the local operating system. PostgreSQL runs in a separate Docker container.

## 3. Fundamental Concepts

- **Source code:** Human-readable application implementation.
- **Build artifact:** Compiled JavaScript generated from TypeScript.
- **Runtime:** Node.js executes the application.
- **Process:** A running instance of the application.
- **Port:** A transport-layer identifier used to reach a network service.
- **Liveness:** Indicates whether the application is alive.
- **Readiness:** Indicates whether the application is ready to receive traffic.
- **Graceful shutdown:** Controlled termination of an application process.

## 4. Architecture Decision

Establish and verify the local baseline before deploying to AWS. This reduces troubleshooting complexity by separating application defects from infrastructure configuration problems.

## 5. Verification

| Verification | Status | Evidence |
|---|---|---|
| Git baseline | Passed | Source commit `3e85cde` |
| Runtime compatibility | Passed | Node.js 24.21.0, pnpm 12.11.2 |
| Dependency installation | Passed | Frozen lockfile installation |
| Type checking | Pending evidence | Typecheck output not recorded |
| Linting | Pending evidence | Lint output not recorded |
| Production build artifact | Present | `dist/server.js` exists |
| Automated tests | Passed (reported) | All tests passed according to local execution report |
| Liveness check | Passed | HTTP 200 |
| Readiness check | Passed | HTTP 200 |
| PostgreSQL container | Healthy | PostgreSQL 17 image, host port 5434 |
| Database schema discovery | Pending | Actual database tables not yet recorded |
| Migration verification | Blocked | No migration path from database state to application contract |
| Process failure experiment | Pending | Execution evidence not yet recorded |

### 5.1. Known Migration Issue

The existing migration targets contract `920a87b`, while the application contract is `03f7b94`.

Prisma reports no migration path from the current database state to the application contract.

The migration must be reconciled before implementing database-dependent features or deploying the application to Amazon RDS.

## 6. Failure Experiment

Stop the application process and observe HTTP connectivity and PostgreSQL availability.

Record actual observations before marking this experiment as completed.

## 7. Remaining Limitations

- Authentication and authorization are not yet implemented.
- Database migration requires reconciliation.
- Persistent plant storage is not yet implemented.
- Frontend is not yet implemented.
- Infrastructure deployment has not started.