# LMS Phased Implementation Plan

## MVP scope (phase 1)
- Auth: register, login, JWT issuance, JWT validation
- Roles: STUDENT and ADMIN
- Course listing and details (read-only for users)
- Enrollment creation and progress placeholder
- Video player page with placeholder content
- Protected routes in frontend

## Milestones
1. Scaffold and baseline integration
   - Frontend routes, auth services, protected routes
   - Backend services with Eureka + Gateway
   - MySQL connectivity per service
2. Core business flows
   - User registration and login
   - Course list and course details
   - Enrollment creation and progress update
3. Stability and NFR readiness
   - Centralized error handling
   - Validation and common response models
   - Basic logging and trace IDs

## Phase 2 (enhancements)
- Course search and filter
- Admin dashboards
- Video hosting integration
- Better progress tracking and completion rules

## Phase 3 (scale and observability)
- Distributed tracing (OpenTelemetry)
- Metrics and dashboards
- Rate limiting at the gateway

## Non-functional requirements
- Security: JWT validation, password hashing, role-based access
- Reliability: retries for service-to-service calls
- Scalability: stateless services with horizontal scaling
- Observability: structured logs, trace and correlation IDs
- Performance: p95 latency targets per endpoint

