<div align="center">

# 🎓 LearnHub

### Microservices-Based Learning Management System

![Java](https://img.shields.io/badge/Java-17-orange?style=for-the-badge&logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2.4-green?style=for-the-badge&logo=springboot)
![Spring Cloud](https://img.shields.io/badge/Spring_Cloud-Microservices-brightgreen?style=for-the-badge&logo=spring)
![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Authentication-black?style=for-the-badge&logo=jsonwebtokens)
![Maven](https://img.shields.io/badge/Maven-Build-red?style=for-the-badge&logo=apachemaven)

A full-stack online learning platform built using Java, Spring Boot,
Spring Cloud, React.js, and MySQL with a microservices architecture.

[Overview](#-project-overview) •
[Features](#-key-features) •
[Architecture](#-microservices-architecture) •
[Installation](#-installation-and-setup) •
[API Documentation](#-rest-api-endpoints)

</div>

---

## 📖 Project Overview

LearnHub is a Microservices-Based Learning Management System designed
to provide an interactive and structured online learning experience.

The application allows students to explore courses, enroll in courses,
access learning materials, participate in quizzes, maintain personal
notes, and track their learning progress.

The backend follows a microservices architecture where each business
service operates independently and manages its own database.

Spring Cloud Gateway provides a centralized entry point for client
requests, while Netflix Eureka handles service registration and
discovery.

Spring Security and JWT provide authentication and role-based access
control across the application.

---

## 🎯 Problem Statement

Traditional monolithic learning management systems can become difficult
to maintain and scale as the application grows.

When authentication, course management, and enrollment functionality
are tightly coupled within a single application, developers may face
challenges such as:

- Difficulty scaling individual modules.
- Increased maintenance complexity.
- Deployment dependencies between modules.
- Limited fault isolation.
- Complex database management.

## 💡 Proposed Solution

LearnHub separates the application into independently manageable
microservices.

Each microservice has a specific business responsibility, its own
Spring Boot application, and an independent database.

This architecture supports:

- Independent service deployment.
- Service-level scalability.
- Improved fault isolation.
- Easier maintenance.
- Centralized API routing.
- Dynamic service discovery.
- Independent database management.

---

## 📸 Application Screenshots

### Home Page

![Home Page](docs/ui-redesign/home.png)

### Student Dashboard

![Student Dashboard](docs/ui-redesign/dashboard.png)

### Course Management

![Course Catalog](docs/ui-redesign/enrolled.png)

### Admin Dashboard

![Admin Dashboard](docs/ui-redesign/admin.png)

---

## 🚀 Key Features

### 👨‍🎓 Student Features

- Student registration and login
- JWT-based authentication
- Personalized dashboard
- Course search and filtering
- Course enrollment
- Course bookmarking
- Favorite course management
- Lesson-based learning
- Practice quizzes
- Quiz results and explanations
- Personal learning notes
- Learning progress tracking
- Course completion tracking
- Light and dark mode

### 👨‍💼 Admin Features

- Administrator authentication
- Create, update, and delete courses
- Publish and manage courses
- Category management
- Instructor management
- Course module management
- Lesson management
- Quiz question management
- Student management
- Enrollment management
- Student access control

### ⚙️ Backend Features

- Microservices architecture
- RESTful API development
- API Gateway
- Eureka Service Discovery
- Inter-service communication
- JWT authentication
- Role-based authorization
- Spring Data JPA
- Hibernate ORM
- Database migrations using Flyway
- Exception handling
- Request validation
- Database-per-service architecture

---

## 🏗️ Microservices Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Spring Cloud API Gateway]

    B -. Service Discovery .-> C[Eureka Server]

    B --> D[User Service]
    B --> E[Course Service]
    B --> F[Enrollment Service]

    D -. Registration .-> C
    E -. Registration .-> C
    F -. Registration .-> C

    D --> G[(User Database)]
    E --> H[(Course Database)]
    F --> I[(Enrollment Database)]

    F <-->|REST API| E
    F -->|OpenFeign| D
```

### Architecture Components

| Service | Port | Responsibility |
|---------|------|----------------|
| React Frontend | 5173 | User interface |
| API Gateway | 8080 | Centralized API routing |
| User Service | 8081 | Authentication and user management |
| Course Service | 8082 | Course and curriculum management |
| Enrollment Service | 8083 | Enrollment and progress management |
| Eureka Server | 8761 | Service registration and discovery |
| MySQL | 3306 | Persistent data storage |

---

## 🔧 Microservices Description

### 1. API Gateway

Spring Cloud Gateway acts as the centralized entry point for
client requests.

#### Responsibilities

- Request routing
- Service discovery integration
- Client-side load balancing
- CORS configuration
- Centralized API access

| Request Path | Destination Service |
|--------------|---------------------|
| `/auth/**` | User Service |
| `/courses/**` | Course Service |
| `/enrollments/**` | Enrollment Service |

---

### 2. Eureka Server

Netflix Eureka acts as the service registry for the application.

Each microservice registers its service name and network location
with Eureka Server.

The API Gateway and other discovery clients use this registry to
locate available service instances dynamically.

#### Responsibilities

- Service registration
- Service discovery
- Dynamic service lookup
- Service instance availability tracking

**Eureka Dashboard**

http://localhost:8761

---

### 3. User Service

The User Service manages user authentication, authorization,
and student accounts.

#### Responsibilities

- User registration
- User login
- JWT token generation
- Password encryption using BCrypt hashing
- Role management
- Student account management

**Database:** `user_db`

**Port:** `8081`

---

### 4. Course Service

The Course Service manages course information and educational
content.

#### Responsibilities

- Course creation and management
- Course categorization
- Instructor management
- Course modules
- Learning materials
- Lesson management
- Quiz management
- Quiz evaluation
- Course reviews

**Database:** `course_db`

**Port:** `8082`

---

### 5. Enrollment Service

The Enrollment Service manages the relationship between students
and their enrolled courses.

#### Responsibilities

- Course enrollment
- Enrollment validation
- Learning progress tracking
- Lesson completion tracking
- Personal notes
- Saved courses
- Favorite courses
- Course completion records

**Database:** `enrollment_db`

**Port:** `8083`

---

## 🔄 Request Flow

### Course Enrollment Workflow

```mermaid
sequenceDiagram
    participant U as Student
    participant G as API Gateway
    participant E as Enrollment Service
    participant C as Course Service
    participant D as Enrollment Database

    U->>G: Enrollment request with JWT
    G->>E: Route enrollment request
    E->>E: Validate JWT and identify student
    E->>C: Validate course and retrieve lesson index
    C-->>E: Return course information
    E->>D: Check existing enrollment

    alt Already enrolled
        E-->>G: 409 Conflict
    else New enrollment
        E->>D: Save enrollment
        D-->>E: Enrollment saved
        E-->>G: Enrollment successful
    end

    G-->>U: Return response
```

1. The student sends an enrollment request through the frontend.
2. The API Gateway locates the Enrollment Service using Eureka.
3. The Enrollment Service validates the JWT.
4. The Course Service verifies the requested course.
5. The Enrollment Service checks for duplicate enrollments.
6. A new enrollment is stored in the enrollment database.
7. The response is returned to the student.

---

## 🛠️ Technology Stack

### Backend

| Technology | Purpose |
|------------|---------|
| Java 17 | Backend programming language |
| Spring Boot | Microservice development |
| Spring Cloud | Distributed application development |
| Spring Security | Authentication and authorization |
| Spring Data JPA | Database operations |
| Hibernate | Object-relational mapping |
| Spring Cloud Gateway | API routing |
| Netflix Eureka | Service discovery |
| OpenFeign | Inter-service communication |
| RestTemplate | REST API communication |
| JWT | Token-based authentication |
| Maven | Dependency and build management |
| Flyway | Database migrations |

### Frontend

| Technology | Purpose |
|------------|---------|
| React.js | User interface development |
| TypeScript | Type-safe development |
| Vite | Development server and build tool |
| Axios | HTTP communication |
| React Router | Application navigation |
| TanStack Query | Server state management |
| CSS | Responsive styling |
| Lucide React | Icons |

### Database and Testing

| Technology | Purpose |
|------------|---------|
| MySQL | Relational database |
| H2 Database | Testing |
| JUnit | Automated testing |
| Spring Boot Test | Backend testing |
| Node.js Test Runner | Frontend testing |
| Git | Version control |
| GitHub | Source code hosting |
| Postman | API testing |

---

## 🗄️ Database Architecture

This application follows the Database-per-Service design pattern.

Each business microservice maintains its own database and manages
its own data independently.

```mermaid
flowchart LR
    A[User Service] --> B[(user_db)]
    C[Course Service] --> D[(course_db)]
    E[Enrollment Service] --> F[(enrollment_db)]
```

### Course Database Tables

| Table Name | Description |
|------------|-------------|
| categories | Course categories |
| instructors | Instructor information |
| courses | Course details |
| course_modules | Course modules |
| lessons | Learning materials |
| questions | Quiz questions |
| quiz_results | Student quiz results |
| reviews | Course reviews |
| demo_batches | Demo data import history |
| flyway_schema_history | Database migration history |

### Course Database Relationships

```mermaid
erDiagram
    CATEGORIES ||--o{ COURSES : contains
    INSTRUCTORS ||--o{ COURSES : teaches
    COURSES ||--o{ COURSE_MODULES : includes
    COURSE_MODULES ||--o{ LESSONS : contains
    COURSE_MODULES ||--o{ QUESTIONS : contains
    QUESTIONS ||--o{ QUIZ_RESULTS : receives
    COURSES ||--o{ REVIEWS : receives
```

---

## 🔐 Security Implementation

The application uses Spring Security and JSON Web Tokens (JWT)
to authenticate users and protect REST APIs.

### Authentication Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant G as API Gateway
    participant S as User Service
    participant D as MySQL

    U->>G: Email and password
    G->>S: Forward login request
    S->>D: Retrieve user information
    D-->>S: User record
    S->>S: Verify password and generate JWT
    S-->>G: Return JWT
    G-->>U: Authentication successful
    U->>G: Request with Bearer token
```

### Security Features

- JWT-based authentication
- BCrypt password hashing
- Role-based access control
- Token expiration
- Protected REST endpoints
- Input validation
- CORS configuration

### Supported Roles

| Role | Permissions |
|------|-------------|
| STUDENT | Browse courses, enroll, learn and track progress |
| ADMIN | Manage courses, students and enrollments |

### Authorization Header

```http
Authorization: Bearer <your-jwt-token>
```

---

## 📁 Project Structure

```text
lerning-application-microservices/
│
├── backend/
│   │
│   ├── api-gateway/
│   │   ├── src/
│   │   └── pom.xml
│   │
│   ├── eureka-server/
│   │   ├── src/
│   │   └── pom.xml
│   │
│   ├── user-service/
│   │   ├── src/
│   │   └── pom.xml
│   │
│   ├── course-service/
│   │   ├── src/
│   │   └── pom.xml
│   │
│   └── enrollment-service/
│       ├── src/
│       └── pom.xml
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   ├── tests/
│   ├── package.json
│   └── vite.config.ts
│
├── docs/
│   └── ui-redesign/
│
└── README.md
```

---

## 💻 Installation and Setup

### Prerequisites

Install the following software before running the application.

- Java JDK 17 or 21
- Apache Maven
- MySQL 8
- Node.js 22.19 or later in the 22.x series
- npm
- Git

### Step 1. Clone the Repository

```bash
git clone https://github.com/stevekalix/lerning-application-microservices.git
```

```bash
cd lerning-application-microservices
```

### Step 2. Create MySQL Databases

Open MySQL Workbench and execute the following queries.

```sql
CREATE DATABASE IF NOT EXISTS user_db;

CREATE DATABASE IF NOT EXISTS course_db;

CREATE DATABASE IF NOT EXISTS enrollment_db;
```

Flyway automatically manages database schema migrations when
the corresponding services start.

### Step 3. Configure Environment Variables

Configure the following environment variables for the business
microservices.

| Variable | Description |
|----------|-------------|
| `LEARNHUB_DB_USER` | MySQL username |
| `LEARNHUB_DB_PASSWORD` | MySQL password |
| `LEARNHUB_JWT_SECRET` | Shared JWT signing secret |

Example for Windows PowerShell:

```powershell
$env:LEARNHUB_DB_USER = "your_mysql_username"
$env:LEARNHUB_DB_PASSWORD = "your_mysql_password"
$env:LEARNHUB_JWT_SECRET = "your_shared_random_secret_of_at_least_32_bytes"
```

Replace the placeholders with your local configuration.

Use the same JWT signing secret for all three business services.
Set these variables in each terminal running a business service.

Never commit real database passwords or JWT secrets to GitHub.

### Step 4. Start Eureka Server

```bash
mvn -f backend/eureka-server/pom.xml spring-boot:run
```

Open http://localhost:8761

### Step 5. Start User Service

```bash
mvn -f backend/user-service/pom.xml spring-boot:run
```

### Step 6. Start Course Service

```bash
mvn -f backend/course-service/pom.xml spring-boot:run
```

### Step 7. Start Enrollment Service

```bash
mvn -f backend/enrollment-service/pom.xml spring-boot:run
```

### Step 8. Start API Gateway

```bash
mvn -f backend/api-gateway/pom.xml spring-boot:run
```

Run each backend service in a separate terminal from the
repository root.

### Step 9. Start Frontend

```bash
cd frontend
```

```bash
npm ci
```

```bash
npm run dev
```

### Step 10. Access the Application

| Application | URL |
|-------------|-----|
| Frontend | http://localhost:5173 |
| API Gateway | http://localhost:8080 |
| Eureka Dashboard | http://localhost:8761 |

---

## 📚 Demo Data Configuration

The application supports automatic demo data generation using
the Spring Boot development profile.

| Mode | Courses | Students | Administrators | Enrollments |
|------|---------|----------|----------------|-------------|
| off | 0 | 0 | 0 | 0 |
| light | 10 | 10 | 2 | 30 |
| full | 100 | 200 | 2 | 1000 |

To enable demo data, configure these additional environment
variables before starting the business services.

```powershell
$env:SPRING_PROFILES_ACTIVE = "dev"
$env:LEARNHUB_SEED = "light"
$env:LEARNHUB_STUDENT_PASSWORD = "replace-with-student-password"
$env:LEARNHUB_ADMIN_ONE = "replace-with-first-admin-password"
$env:LEARNHUB_ADMIN_TWO = "replace-with-second-admin-password"
```

Choose three distinct demo passwords with at least 16 characters
and at most 72 UTF-8 bytes each.

The development profile uses separate databases.

- `learnhub_user_dev`
- `learnhub_course_dev`
- `learnhub_enrollment_dev`

### Demo Accounts

| Role | Email |
|------|-------|
| Student | student001@learnhub.example |
| Admin | admin1@learnhub.example |
| Admin | admin2@learnhub.example |

Use the corresponding passwords configured during the initial
demo data import.

---

## 🌐 REST API Endpoints

### Base URL

```http
http://localhost:8080
```

### Authentication APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register a student |
| POST | `/auth/login` | Login |
| GET | `/auth/validate` | Validate JWT |
| GET | `/auth/students` | Retrieve students |

### Course APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/courses` | Retrieve courses |
| GET | `/courses/{id}` | Retrieve course details |
| POST | `/courses` | Create a course |
| PUT | `/courses/{id}` | Update a course |
| DELETE | `/courses/{id}` | Delete a course |
| GET | `/courses/categories` | Retrieve categories |
| GET | `/courses/instructors` | Retrieve instructors |
| GET | `/courses/{id}/outline` | Retrieve curriculum |
| GET | `/courses/{id}/quiz` | Retrieve quiz questions |
| POST | `/courses/{id}/quiz/{questionId}` | Submit an answer |

### Enrollment APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/enrollments` | Enroll in a course |
| GET | `/enrollments/user/{userId}` | Retrieve enrollments |
| GET | `/enrollments/mine/{courseId}` | Check enrollment |
| PATCH | `/enrollments/{id}/progress` | Update progress |
| GET | `/enrollments/{id}/study` | Retrieve study details |
| PUT | `/enrollments/{id}/note` | Save personal notes |
| GET | `/enrollments/saved` | Retrieve saved courses |
| PUT | `/enrollments/saved/{course}` | Update saved courses |

---

## 🧪 Sample API Requests

### 1. User Registration

**POST** `/auth/register`

```json
{
  "email": "student@example.com",
  "password": "ExamplePassword@123",
  "role": "STUDENT"
}
```

### 2. User Login

**POST** `/auth/login`

```json
{
  "email": "student@example.com",
  "password": "ExamplePassword@123"
}
```

### Sample Response

```json
{
  "token": "<generated-jwt-token>"
}
```

### 3. Get All Courses

**GET** `/courses`

```http
Authorization: Bearer <your-jwt-token>
```

### 4. Enroll in a Course

**POST** `/enrollments`

```json
{
  "courseId": 1
}
```

Replace `1` with an existing course ID and include the JWT
authorization header.

---

## 🧪 Testing

### Backend Testing

```bash
mvn -f backend/user-service/pom.xml test
```

```bash
mvn -f backend/course-service/pom.xml test
```

```bash
mvn -f backend/enrollment-service/pom.xml test
```

### Frontend Testing

```bash
cd frontend
npm run lint
npm test
npm run build
```

---

## 📈 Advantages of Microservices

- Independent development and deployment
- Individual service scalability
- Improved fault isolation
- Separation of business responsibilities
- Independent database management
- Easier maintenance and debugging
- Flexible technology integration
- Better support for distributed development teams

---

## 🔮 Future Enhancements

- [ ] Docker containerization
- [ ] Kubernetes orchestration
- [ ] Redis caching
- [ ] Apache Kafka integration
- [ ] CI/CD pipeline using GitHub Actions
- [ ] Cloud deployment
- [ ] OAuth 2.0 and Google authentication
- [ ] Email notifications
- [ ] Course completion certificates
- [ ] Payment gateway integration
- [ ] AI-based course recommendations
- [ ] Centralized logging and monitoring
- [ ] Circuit breaker implementation using Resilience4j

---

## 👨‍💻 Author

### Manikandan S

**B.E. Computer Science and Engineering**

**Karpagam Institute of Technology, Coimbatore**

- Java Backend Development
- Spring Boot
- Microservices Architecture
- REST API Development
- MySQL
- Full-Stack Development

[![GitHub](https://img.shields.io/badge/GitHub-stevekalix-181717?style=for-the-badge&logo=github)](https://github.com/stevekalix)

---

<div align="center">

### ⭐ If you find this project useful, consider giving it a star!

Developed by **Manikandan S**

</div>
