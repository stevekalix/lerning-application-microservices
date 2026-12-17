# LearnHub UI redesign

Implemented on `feature/professional-ui-redesign` in the existing React/Vite frontend. Verification completed on 14 December 2026. No schema, gateway route or public JSON contract changes were made.

[Landing page](docs/ui-redesign/home.png) · [Dashboard](docs/ui-redesign/dashboard.png) · [Course catalog](docs/ui-redesign/enrolled.png) · [Admin](docs/ui-redesign/admin.png)

## Start the application

1. Use Java 17 or 21, Maven, MySQL, and Node 22.19 with npm. Ensure the existing `user_db`, `course_db` and `enrollment_db` databases are available. The UI does not initialize MySQL. Review each service’s Spring datasource configuration and supply the database connection and a common JWT signing key through secure local configuration.
2. From the repository root run each command below in its own terminal. Start Eureka first. Restart any already running enrollment service from the updated source to pick up the token forwarding fix.

```powershell
mvn -f backend/eureka-server/pom.xml spring-boot:run
mvn -f backend/user-service/pom.xml spring-boot:run
mvn -f backend/course-service/pom.xml spring-boot:run
mvn -f backend/enrollment-service/pom.xml spring-boot:run
mvn -f backend/api-gateway/pom.xml spring-boot:run
```

3. Check service registration at [Eureka](http://localhost:8761). In another terminal, start the frontend. The current workspace already has the required packages. On a fresh checkout run `npm ci` in `frontend` before starting Vite.

```powershell
Set-Location frontend
npm run dev
```

4. Open [LearnHub](http://localhost:5173). Register a student or sign in with an existing account. To manage courses, use an administrator account provisioned by the system operator. The catalog requires authentication.
5. For a production build run `npm run build` in `frontend`. Serve `dist` with SPA history fallback. The default gateway is `http://localhost:8080`. Set `VITE_API_BASE_URL` before building to select a different gateway. Configure gateway CORS for any additional web origin. Keep credentials and signing keys out of Vite variables.

## What changed

| Files | Responsibility |
| --- | --- |
| `frontend/index.html`, `src/main.tsx`, `src/App.tsx`, `vite.config.ts`, `tsconfig.json` | One strict TypeScript entry point, lazy routes, pre-paint theme selection, error boundary and separate public, auth and protected layouts. |
| `frontend/package*.json`, `.eslintrc.cjs`, `.gitignore` | Retained React 18, Vite 5, Axios and Router 6. Added Lucide, TanStack Query, TypeScript and a TypeScript parser for ESLint. The Node test runner uses the existing Vite toolchain. |
| `frontend/src/config.ts`, `styles/`, `frontend/public/` | Brand configuration, design tokens, responsive CSS, light/dark/system themes, local Inter font subsets and OFL notice, SVG mark and WebP illustration. |
| `src/context/`, `routes/`, `layouts/AppLayout.tsx`, `components/ui/` | Per-session cache, theme, toasts, role-aware navigation, breadcrumbs, collapsible sidebar and mobile drawer. Native dialogs manage modal focus and Escape. Keyboard focus, progress semantics, reduced motion and error announcements are included. |
| `src/services/`, `hooks/queries.ts`, `types/`, `utils/` | Gateway DTOs, JWT parsing, 15-second Axios timeout, safe HTTP errors, query caching, invalidation, duplicate submission checks, course joins and progress calculations. |
| `src/pages/`, `components/course/`, `components/dashboard/` | Public landing, authentication, learner dashboard, grid/list catalog, course overview and sharing, enrollment, learning view, progress, settings, admin table and course dialogs. |
| `backend/enrollment-service/.../CourseClient.java` and `EnrollmentController.java` | Forward the existing Authorization header only to the course lookup. The original Feign request returned 403 because the course service requires authentication. The same registration and enrollment flow returned 201 after this change. |
| `frontend/tests/`, `frontend/FRONTEND_SETUP.md`, `docs/ui-redesign/` | Repeatable tests, startup guide and browser screenshots. |

The former `main.jsx` mounted a separate JSX app. The unused TSX path relied on unsupported fields, mock data and routes. The replacement removes both conflicting module paths, the second Vite config, mock fallback, hardcoded ratings, random progress, placeholder YouTube embed and nonfunctional controls. The source paths above are relative to `frontend` unless otherwise qualified.

## Routes and data

- `/` introduces the platform. Course discovery sends signed-out visitors to login. `/login` and `/register` use only the supported DTO fields. Confirmation and the eight-character signup minimum are client-side checks. The server response contains a token. The client reads numeric `sub`, `email`, `role` and `exp` for display, navigation and expiry. It preserves the existing `lms_token` storage key, handles logout across tabs, and drops the session cache when identity changes.
- `/dashboard`, `/my-learning` and `/my-progress` combine `GET /enrollments/user/{userId}` with `GET /courses` by `courseId`. Each enrollment contributes to the rounded arithmetic mean. Progress of 0 means not started, 1–99 means in progress, and 100 means complete. Missing courses retain their existing enrollment record with an unavailable label. Discovery excludes enrolled courses.
- `/courses` supports local search across title, instructor and description, sorting, clearing and retry. `/courses/:courseId` loads the detail endpoint, uses only the real instructor for related matches, and otherwise labels other courses as exploration. Sharing uses Web Share or clipboard. Enrollment posts `courseId`. Successful mutations update the cache and refresh affected queries.
- `/courses/:courseId/video` checks the current user’s enrollment. Learning links preserve the enrollment ID when more than one record exists. Manual course progress uses `PATCH /enrollments/{id}/progress` with an integer from 0 through 100. Notes use a per-user and per-course local storage key. They stay on this browser after logout and can be cleared by saving an empty note. They do not sync.
- `/admin/courses` is the administrator landing page and uses the existing protected POST, PUT and DELETE operations. The form sends only title, instructor and description and caps each field at 255 characters to match the default JPA string columns. `/settings` exposes the account identity and browser theme preference.

## Verification

| Check | Result |
| --- | --- |
| `npm run lint` | Passed for TS and TSX source. |
| `npm test` | 9 passed. Includes JWT claims and expiry, missing courses, search, progress calculation, rendered summary and progress accessibility, request DTOs and headers, safe errors and rapid repeated submission. Tests use an isolated Axios transport. |
| `npm run build` | Passed strict `tsc --noEmit` and Vite production bundling. Entry JavaScript was 86.69 kB gzip. CSS was about 6.8 kB gzip. |
| Dependency verification | npm registry access failed locally. Compatible packages came from local installations and npm cache with registry URLs and integrity data in the lockfile. An offline `npm ci --dry-run --ignore-scripts --no-audit` validated the install plan. A fresh network install was not verified. |
| Spring tests | The three existing service context tests passed using Maven offline and JDK 21, in a temporary source copy to avoid changing tracked build output. |
| Live integration | Ran Eureka, gateway and all three Spring services with isolated in-memory H2 test databases on separate ports. The browser build targeted the test gateway on 18080. A test admin was provisioned only in the temporary database. No changes were made to the user’s MySQL records. The final local production build uses the workspace gateway configuration. |
| Authentication | Verified student registration and confirmation mismatch, invalid login, duplicate email, successful student and admin login, refresh, expiry, logout, protected URLs and student redirect away from admin. |
| Course workflows | Verified empty catalog and empty learner dashboard, creation, editing, deletion and cancellation, missing course handling, search by all three fields, sorting, grid/list, details, clipboard fallback, enrollment and course progress after reload. A delayed double-click test sent a single enrollment POST after adding a synchronous mutation guard. |
| Learning and navigation | Verified My Learning filters, local notes after reload, dashboard counts and rounded mean, My Progress, sidebar and drawer, dropdown logout, settings, dark theme persistence and system theme. The development entry, login, dashboard, learning and logout smoke test produced no browser errors or warnings. |
| Error paths | Verified skeletons with delayed traffic, blocked network and successful retry, missing item 404 and real auth errors. Used browser-level response overrides to exercise protected 401, 403, 500 and 503 responses. |
| Responsive checks | Chrome via Playwright at 320, 375, 430, 768, 1024, 1440 and 1920 CSS pixels. Checked for document overflow and inspected representative desktop, laptop, tablet and mobile captures. No horizontal document overflow in the tested routes. |

The browser checks were run locally. Screenshots show temporary QA records created through the services. No fixture data ships in the app. MySQL end-to-end behavior, native OS sharing, other browser engines, physical devices and a formal WCAG audit remain unverified.

## Security findings for the backend owner

1. **Public registration accepts a client-selected role.** In `user-service/.../AuthController.register`, the server converts the supplied role directly to `UserRole`. The UI always sends `STUDENT`, but the server must enforce student-only public registration and reserve role changes for a protected administrative workflow. Address this before public deployment. The requested review leaves the backend registration contract unchanged.
2. **The validation endpoint always returns OK.** `SecurityConfig` permits `/auth/**` and `AuthController.validate` returns 200 without checking an authenticated principal. The client relies on expiry and real protected requests. It does not treat this endpoint as proof of authentication. Backend filters and method security remain authoritative.
3. **Sensitive defaults are present in the repository’s Spring configuration.** Replace and rotate any active shared secrets before deployment. Configure service credentials outside source control. No values are reproduced here. Browser token and note storage remain readable by scripts running on the site.

## Remaining service limits

- The Course model has no videos, ordered lessons, captions or curriculum. The learning view explicitly reports unavailable content. The component accepts a future ordered lesson collection, with conditional video and navigation controls. Full delivery needs course-linked authorized media, ordering, lesson titles and descriptions, captions, and a service to persist lesson completion and resume position.
- The current APIs do not provide synchronized notes, history, study time, streaks, ratings, reviews, certificates, prices, difficulty, categories, account editing, password resets, social sign-in or notifications. These are omitted. Thumbnails are deterministic illustrations based on course ID.
- The enrollment service does not enforce a unique user/course enrollment, and deleting a course leaves the enrollment record. The frontend prevents repeated in-flight submissions and handles unavailable records. Cross-device uniqueness and deletion policy require backend work.
- Large catalogs currently require downloading the full course list for search, sorting and joins. Server pagination and search would improve scalability.

## Screenshots

| View | Captures |
| --- | --- |
| Home | [Desktop](docs/ui-redesign/home.png) · [Dark](docs/ui-redesign/dark-home.png) · [Mobile](docs/ui-redesign/mobile-home.png) |
| Authentication | [Log in](docs/ui-redesign/login.png) · [Register](docs/ui-redesign/register.png) |
| Dashboard | [Desktop](docs/ui-redesign/dashboard.png) · [Laptop](docs/ui-redesign/laptop.png) · [Mobile](docs/ui-redesign/mobile-dashboard.png) |
| Courses | [Catalog](docs/ui-redesign/enrolled.png) · [Tablet](docs/ui-redesign/tablet.png) · [Details](docs/ui-redesign/details.png) |
| Learning | [My Learning](docs/ui-redesign/learning.png) · [Learning view](docs/ui-redesign/player.png) · [Progress](docs/ui-redesign/progress.png) · [Dark progress](docs/ui-redesign/dark-progress.png) |
| Administration and errors | [Course management](docs/ui-redesign/admin.png) · [Retry state](docs/ui-redesign/offline.png) |

## Illustration

The built-in imagegen tool created the transparent artwork. The optimized asset is saved at `frontend/public/learner.webp`. The app uses it on the landing, authentication and dashboard views.

<details><summary>Generation prompt</summary>

> Use case: stylized-concept. A hero illustration asset for LearnHub, a polished learning platform, with transparent background. Wide 5:4 composition. A beautiful original, sophisticated editorial vector illustration of a young adult male student with warm tan skin, short tousled dark navy curly hair, large ivory over-ear headphones, wearing a vivid indigo-purple hoodie and a relaxed engaged smile looking down, studying on a pale lavender laptop, seen from the waist up in front three-quarter view. He is typing, his arms resting on a light lavender desk with a fine navy baseline. A white simple geometric sticker on the back of the laptop. A stack of two violet and peach hardcover textbooks and a yellow mug on the left end of the desk, a small leafy green plant in a ribbed terracotta pot on the far right. Behind him a very light pastel lavender organic oval blob. Floating around his head, isolated and well-spaced: a slightly tilted white rounded square with a purple code </> icon upper left, a small golden yellow lightbulb with rays upper right, paper airplane with looping dashed flight path in the sky, tiny four-point sparkles and pluses. Clean flat graphic expanses of vibrant indigo #4f46e5, periwinkle, deep near-black navy, amber, warm peach. Bold confident shapes with fine dark navy outlines, a few crisp shadow planes, a touch of fine print texture, expressive human personality, premium illustration studio quality. Cohesive, cheerful and clever. Strong silhouette, fills the canvas, small transparent margin around entire illustration, nothing clipped. No text, no labels, no brands or letters, no typography, no large background rectangle, no UI, no watermark, no 3D rendering.

</details>
