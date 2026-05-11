# LMS Backend Startup Guide

## Service Start Order

Run the services in this order (each in a separate terminal):

### 1. Eureka Server (Registry)
**Port: 8761**
```bash
cd backend/eureka-server
mvn spring-boot:run
```
**Why first?** Other services need to register with Eureka for discovery.

### 2. API Gateway 
**Port: 8080**
```bash
cd backend/api-gateway
mvn spring-boot:run
```
**Why second?** Acts as the entry point. Routes requests to backend services.

### 3. User Service
**Port: 8081**
```bash
cd backend/user-service
mvn spring-boot:run
```
**Why third?** Provides authentication and JWT token generation.

### 4. Course Service
**Port: 8082**
```bash
cd backend/course-service
mvn spring-boot:run
```
**Why fourth?** Provides course data for enrollment service to validate.

### 5. Enrollment Service
**Port: 8083**
```bash
cd backend/enrollment-service
mvn spring-boot:run
```
**Why last?** Depends on Course Service (via Feign client).

## Prerequisites

Before running any service:
1. **MySQL 8.x running** on localhost:3306 with user `root` and password `root123`

2. **Create databases** – Choose ONE of these methods:

   **Option A (Easiest – Windows batch file):**
   ```bash
   setup-databases.bat
   ```

   **Option B (PowerShell):**
   ```powershell
   powershell -ExecutionPolicy Bypass -File setup-databases.ps1
   ```

   **Option C (Manual MySQL):**
   ```sql
   CREATE DATABASE user_db;
   CREATE DATABASE course_db;
   CREATE DATABASE enrollment_db;
   ```

3. **Java 17+** and **Maven 3.9+** installed

## Quick Start Script (Windows PowerShell)

Run all services in the correct order:
```powershell
# Terminal 1: Eureka Server
cd "C:\Users\Venkatesan\OneDrive\Desktop\lerning application\backend\eureka-server"; mvn spring-boot:run

# Terminal 2: API Gateway (wait for Eureka to start first)
cd "C:\Users\Venkatesan\OneDrive\Desktop\lerning application\backend\api-gateway"; mvn spring-boot:run

# Terminal 3: User Service
cd "C:\Users\Venkatesan\OneDrive\Desktop\lerning application\backend\user-service"; mvn spring-boot:run

# Terminal 4: Course Service
cd "C:\Users\Venkatesan\OneDrive\Desktop\lerning application\backend\course-service"; mvn spring-boot:run

# Terminal 5: Enrollment Service
cd "C:\Users\Venkatesan\OneDrive\Desktop\lerning application\backend\enrollment-service"; mvn spring-boot:run
```

## Verify Services Are Running

Once all services start, check Eureka dashboard:
- Open browser: `http://localhost:8761`
- You should see 4 registered services:
  - `API-GATEWAY`
  - `USER-SERVICE`
  - `COURSE-SERVICE`
  - `ENROLLMENT-SERVICE`

## Test the Backend (Optional)

### 1. Register a new user
```bash
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","role":"STUDENT"}'
```

### 2. Login
```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

Response will include a JWT token.

### 3. Get courses (requires valid JWT)
```bash
curl -X GET http://localhost:8080/courses \
  -H "Authorization: Bearer <TOKEN_FROM_LOGIN>"
```

## Frontend Setup

Once backend is running:

1. Navigate to frontend directory:
   ```bash
   cd frontend
   npm install
   ```

2. Create `.env` file (optional, defaults to http://localhost:8080):
   ```
   VITE_API_BASE_URL=http://localhost:8080
   ```

3. Run React dev server:
   ```bash
   npm run dev
   ```

4. Open browser: `http://localhost:5173`

## Troubleshooting

- **Eureka not starting?** Make sure port 8761 is not in use
- **Services not registering?** Check logs for Eureka connection errors
- **JWT validation failing?** Ensure the JWT secret is consistent across all services
- **Database connection error?** Verify MySQL is running and databases exist

