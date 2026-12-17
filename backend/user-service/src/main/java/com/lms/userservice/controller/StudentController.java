package com.lms.userservice.controller;

import com.lms.userservice.model.User;
import com.lms.userservice.model.UserRole;
import com.lms.userservice.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/auth/students")
public class StudentController {
    private final UserRepository users;

    public StudentController(UserRepository users) { this.users = users; }

    public record Student(Long id, String email, String fullName, boolean active, boolean demo, LocalDateTime createdAt) {
        static Student of(User user) {
            return new Student(user.getId(), user.getEmail(), user.getFullName(), user.isActive(), user.isDemo(), user.getCreatedAt());
        }
    }
    public record Students(List<Student> items, long total) {}
    public record Edit(@NotBlank @Size(max=120) String fullName, boolean active) {}

    @GetMapping
    public Students list(@RequestParam(defaultValue="") String search, @RequestParam(defaultValue="0") int page) {
        var result = users.findByRoleAndEmailContainingIgnoreCase(UserRole.STUDENT, search.trim(),
            PageRequest.of(Math.max(0,page), 20, Sort.by("id")));
        return new Students(result.map(Student::of).getContent(), result.getTotalElements());
    }

    private User student(long id) {
        return users.findById(id).filter(u -> u.getRole() == UserRole.STUDENT)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/{id}")
    public Student get(@PathVariable long id) { return Student.of(student(id)); }

    @PutMapping("/{id}")
    @Transactional
    public Student update(@PathVariable long id, @Valid @RequestBody Edit edit) {
        User user = student(id);
        user.setFullName(edit.fullName().trim());
        user.setActive(edit.active());
        return Student.of(user);
    }
}
