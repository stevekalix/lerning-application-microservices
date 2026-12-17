LearnHub | Microservices-Based Learning Management System
LearnHub is a full-stack learning platform built with Java, Spring Boot, Spring Cloud, React, and MySQL. Students can enroll in courses, work through lessons, take quizzes, and track their progress. Administrators can publish courses, edit lessons, and manage student access.

The backend separates users, courses, and enrollments into three Spring Boot microservices. Each service owns its MySQL database. Spring Cloud Gateway gives the React application one API address, and Netflix Eureka lets the backend locate running service instances by name.

Architecture · Run locally · API examples · Tests
Course catalog	Student dashboard
[!\[Browse courses and view enrollment status\]\(docs/ui-redesign/enrolled.png)](docs/ui-redesign/enrolled.png)	[!\[View course completion and resume learning\]\(docs/ui-redesign/dashboard.png)](docs/ui-redesign/dashboard.png)
[Home page](docs/ui-redesign/home.png) · [Course management](docs/ui-redesign/admin.png)
What users can do
Students	Administrators
Search the catalog and save favorite courses.	Create courses and control when they become visible.
Enroll, resume a lesson, and save personal notes.	Organize lessons and quiz questions into ordered modules.
Answer practice questions and review explanations.	Manage categories and instructor profiles.
Mark lessons complete and track progress across courses.	Edit student access and assign or remove enrollments.
Architecture
```mermaid
flowchart TD
    Web["React web app"] -->|HTTP| Gateway["API Gateway"]
    Gateway -.->|Discover instances| Eureka["Eureka registry"]
    Gateway -->|/auth| Users["User service"]
    Gateway -->|/courses| Courses["Course service"]
    Gateway -->|/enrollments| Enrollment["Enrollment service"]
    Users --> UDB[("User database")]
    Courses --> CDB[("Course database")]
    Enrollment --> EDB[("Enrollment database")]
```
Component	Port	Responsibility	Default database
[Frontend](frontend/)	5173	Student and administrator interfaces	—
[API Gateway](backend/api-gateway/)	8080	Routes API requests to registered instances	—
[Eureka Server](backend/eureka-server/)	8761	Maintains the service registry	—
[User Service](backend/user-service/)	8081	Registration, login, JWT issuance, and student accounts	user_db
[Course Service](backend/course-service/)	8082	Course catalog, instructors, lessons, quizzes, and reviews	course_db
[Enrollment Service](backend/enrollment-service/)	8083	Enrollments, saved courses, notes, and completion records	enrollment_db
What happens when a student enrolls?
1. The student signs in through POST /auth/login. The User Service returns a JSON Web Token (JWT).
2. The React app sends POST /enrollments with the course ID and the token. The gateway uses Eureka's registry to locate an Enrollment Service instance.
3. The Enrollment Service identifies the student from the token and calls the Course Service through OpenFeign to check the course and its lesson index.
4. If the student is already enrolled, the service returns 409 Conflict. Otherwise, it saves a new enrollment in its own database.
5. When the student opens a lesson, the Course Service checks enrollment through GET /enrollments/mine/{courseId} before returning the lesson content.
This keeps enrollment records under one service. The Course Service can check access through an API without reading the enrollment database directly.
Technology stack
Layer	Technologies
Frontend	React 18, TypeScript, Vite, React Router, TanStack Query, Axios
Backend	Java 17, Spring Boot 3.2.4, Spring Web, Spring Data JPA, Hibernate
Service communication	Spring Cloud Gateway, Netflix Eureka, OpenFeign, RestTemplate
Authentication	Spring Security, JWT, student and administrator roles
Data	MySQL, Flyway migrations
Build and testing	Maven, JUnit, Spring Boot Test, H2, npm, Node.js test runner
Run locally
These instructions use Windows PowerShell, JDK 17 or 21, Maven, MySQL 8, and Node.js 22.19 or later in the 22.x series with npm. Start MySQL before launching the services.
1. Clone the repository
git clone https://github.com/stevekalix/lerning-application-microservices.git
Set-Location lerning-application-microservices
Run the following backend commands from the repository root.
2. Start service discovery and the gateway
In the first PowerShell window, start Eureka.
mvn -f backend/eureka-server/pom.xml spring-boot:run
Once Eureka opens, start the gateway in a second window.
mvn -f backend/api-gateway/pom.xml spring-boot:run
3. Start the three microservices with demo data
The dev profile uses separate databases named learnhub_user_dev, learnhub_course_dev, and learnhub_enrollment_dev. Give your local MySQL account permission to create and migrate these databases, or create them first and grant access. Flyway applies each service's migrations at startup.

In a third PowerShell window, run the entire block below. It prompts for your MySQL credentials and three different demo passwords. Each demo password must have at least 16 characters and at most 72 UTF-8 bytes. Keep the passwords for signing in later.
function Read-LearnHubPassword([string]$Prompt) {
    $value = Read-Host $Prompt -AsSecureString
    return [System.Net.NetworkCredential]::new('', $value).Password
}

$env:SPRING_PROFILES_ACTIVE = 'dev'
$env:LEARNHUB_SEED = 'light'
$env:LEARNHUB_MYSQL_PORT = '3306'
$env:LEARNHUB_DB_USER = Read-Host 'MySQL username'
$env:LEARNHUB_DB_PASSWORD = Read-LearnHubPassword 'MySQL password'
$env:LEARNHUB_JWT_SECRET = node -p "require('node:crypto').randomBytes(32).toString('base64')"
$env:LEARNHUB_STUDENT_PASSWORD = Read-LearnHubPassword 'Demo student password'
$env:LEARNHUB_ADMIN_ONE = Read-LearnHubPassword 'First admin password'
$env:LEARNHUB_ADMIN_TWO = Read-LearnHubPassword 'Second admin password'

foreach ($service in 'user-service', 'course-service', 'enrollment-service') {
    $command = "mvn -f backend/$service/pom.xml spring-boot:run"
    Start-Process powershell.exe -ArgumentList '-NoExit', '-Command', $command
}
Each service opens in its own window and inherits the same JWT signing key. Wait for all three services and the gateway to appear as UP in Eureka. If you generate a new key, restart all three services with that key and sign in again.
LEARNHUB_SEED	Sample data on a fresh development setup
off	Apply migrations without loading examples.
light	10 courses, 10 students, 2 administrators, and 30 enrollments.
full	100 courses, 200 students, 2 administrators, and 1,000 enrollments.
Each service records completed imports in demo_batches. Changing a password variable after the first import does not reset an existing account. Switching to off leaves previously imported rows in place.
4. Start the frontend
Open a fresh PowerShell window at the repository root.
Set-Location frontend
npm ci
npm run dev
Open LearnHub. The frontend uses the local gateway by default. To change the API address, set VITE_API_BASE_URL before starting Vite. Keep credentials and signing keys out of frontend variables.
Demo account	Password chosen in step 3
student001@learnhub.example	LEARNHUB_STUDENT_PASSWORD
admin1@learnhub.example	LEARNHUB_ADMIN_ONE
admin2@learnhub.example	LEARNHUB_ADMIN_TWO
Try the student workflow. Sign in as the demo student, open My learning, and select a course. Mark a lesson complete, save a note, then open My progress to see the updated completion percentage.

Try the admin workflow. Sign in as an administrator and open Course management. Select a course to edit its modules, lessons, and quiz questions.
Using the default MySQL databases
If you already have user_db, course_db, and enrollment_db in MySQL Workbench, you can run against those databases instead. In a fresh PowerShell window, use the block in step 3 without the profile, seed, MySQL port, or demo password settings. Keep the database credentials, shared JWT key, and service startup loop. The default configuration connects to localhost:3306.

The built-in demo loader runs only with the development profile. A blank course_db.courses table is expected when the demo is running against learnhub_course_dev.
API examples
Send requests through http://localhost:8080. Protected endpoints expect an Authorization: Bearer <token> header.
Method	Path	Purpose
POST	/auth/register	Register a student
POST	/auth/login	Sign in and receive a JWT
GET	/courses	List courses visible to the current user
GET	/courses/{courseId}/outline	View modules and lessons
POST	/enrollments	Enroll using a courseId
GET	/enrollments/{enrollmentId}/study	Read study progress and notes
GET	/courses/{courseId}/quiz	Load practice questions
POST	/courses/manage/lessons	Create or edit a lesson as an administrator
To check the complete login and catalog flow, run this in the PowerShell window used for step 3.
$base = 'http://localhost:8080'
$body = @{
    email = 'student001@learnhub.example'
    password = $env:LEARNHUB_STUDENT_PASSWORD
} | ConvertTo-Json

$session = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType 'application/json' -Body $body
$headers = @{ Authorization = "Bearer $($session.token)" }
$courses = Invoke-RestMethod -Uri "$base/courses" -Headers $headers
$courses | Select-Object courseId, title, difficulty, lessonCount
On a fresh light import, the student should see 10 courses with 20 lessons each.
Tests
From the repository root, run the backend tests and frontend checks.
mvn -f backend/user-service/pom.xml test
mvn -f backend/course-service/pom.xml test
mvn -f backend/enrollment-service/pom.xml test

Set-Location frontend
npm run lint
npm test
npm run build
The frontend build writes to frontend/dist. See the [frontend setup guide](frontend/FRONTEND_SETUP.md) for preview and hosting instructions.
Troubleshooting
Symptom	What to check
The gateway returns 503	Check Eureka for the requested service. Inspect its startup log if it is missing.
Login works but another service returns 401	Restart the three services with the same LEARNHUB_JWT_SECRET and sign in again.
MySQL reports access denied	Check the MySQL username, password, and database privileges in the launch window.
The catalog is empty	Check the active profile and the database name. For the demo, check learnhub_course_dev.demo_batches for the light entry.
Vite reports port 5173 is in use	Stop the existing dev or preview server before starting another one.
