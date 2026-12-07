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

- Dependency installation: Pending.
- Type checking: Pending.
- Linting: Pending.
- Production build: Pending.
- Automated tests: Pending.
- HTTP health checks: Pending.
- PostgreSQL discovery: Pending.
- Migration verification: Pending.

## 6. Failure Experiment

Stop the application process and observe HTTP connectivity and PostgreSQL availability.

Record actual observations before marking this experiment as completed.

## 7. Remaining Limitations

- Authentication and authorization are not yet implemented.
- Database migration requires reconciliation.
- Persistent plant storage is not yet implemented.
- Frontend is not yet implemented.
- Infrastructure deployment has not started.