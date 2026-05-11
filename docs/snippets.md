# Critical Code Snippets

## JWT auth flow (Spring Boot)
```java
String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
return ResponseEntity.ok(new AuthResponse(token));
```

## Feign client call
```java
@FeignClient(name = "course-service")
public interface CourseClient {
    @GetMapping("/courses/{id}")
    CourseDto getCourse(@PathVariable("id") Long id);
}
```

## React Protected Route
```jsx
import { Navigate } from "react-router-dom";
import auth from "../services/auth";

const ProtectedRoute = ({ children }) => {
  if (!auth.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default ProtectedRoute;
```

