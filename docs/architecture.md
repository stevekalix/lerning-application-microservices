# Architecture and Data Flow

## Component and service mapping
- Frontend: React app (routing, JWT storage, API calls)
- API Gateway: Spring Cloud Gateway for routing
- Service Registry: Eureka for service discovery
- User Service: auth, users, roles
- Course Service: course catalog
- Enrollment Service: enrollments and progress

## Service diagram
```mermaid
flowchart LR
  FE[React Frontend] --> GW[API Gateway]
  GW --> US[User Service]
  GW --> CS[Course Service]
  GW --> ES[Enrollment Service]
  US --> DB1[(user_db)]
  CS --> DB2[(course_db)]
  ES --> DB3[(enrollment_db)]
  US --> EU[Eureka]
  CS --> EU
  ES --> EU
  GW --> EU
```

## Auth flow (login)
```mermaid
sequenceDiagram
  actor U as User
  participant FE as Frontend
  participant GW as API Gateway
  participant US as User Service
  U->>FE: Submit email/password
  FE->>GW: POST /auth/login
  GW->>US: Forward request
  US-->>GW: JWT token
  GW-->>FE: JWT token
  FE->>FE: Store token in localStorage
```

## Enrollment flow
```mermaid
sequenceDiagram
  participant FE as Frontend
  participant GW as API Gateway
  participant ES as Enrollment Service
  participant CS as Course Service
  FE->>GW: POST /enrollments (JWT)
  GW->>ES: Forward request
  ES->>CS: GET /courses/{id}
  CS-->>ES: Course exists
  ES-->>GW: Enrollment created
  GW-->>FE: Enrollment response
```

## API contracts (summary)
### User Service
- POST `/auth/register`
- POST `/auth/login`
- GET `/auth/validate`

### Course Service
- GET `/courses`
- GET `/courses/{id}`
- POST `/courses` (ADMIN)
- PUT `/courses/{id}` (ADMIN)
- DELETE `/courses/{id}` (ADMIN)

### Enrollment Service
- POST `/enrollments`
- GET `/enrollments/user/{userId}`
- PATCH `/enrollments/{id}/progress`

