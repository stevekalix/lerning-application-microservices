package com.lms.enrollmentservice.controller;

import com.lms.enrollmentservice.client.CourseClient;
import com.lms.enrollmentservice.dto.EnrollmentRequest;
import com.lms.enrollmentservice.dto.ProgressUpdateRequest;
import com.lms.enrollmentservice.model.Enrollment;
import com.lms.enrollmentservice.repository.EnrollmentRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/enrollments")
public class EnrollmentController {
    private final EnrollmentRepository enrollmentRepository;
    private final CourseClient courseClient;

    public EnrollmentController(EnrollmentRepository enrollmentRepository, CourseClient courseClient) {
        this.enrollmentRepository = enrollmentRepository;
        this.courseClient = courseClient;
    }

    @PostMapping
    public ResponseEntity<Enrollment> enroll(@Valid @RequestBody EnrollmentRequest request, Authentication auth) {
        Long userId = Long.valueOf(auth.getName());
        courseClient.getCourse(request.getCourseId());

        Enrollment enrollment = new Enrollment();
        enrollment.setUserId(userId);
        enrollment.setCourseId(request.getCourseId());
        enrollment.setProgress(0);
        Enrollment saved = enrollmentRepository.save(enrollment);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Enrollment>> listByUser(@PathVariable("userId") Long userId, Authentication auth) {
        Long requesterId = Long.valueOf(auth.getName());
        if (!requesterId.equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(enrollmentRepository.findByUserId(userId));
    }

    @PatchMapping("/{id}/progress")
    public ResponseEntity<Enrollment> updateProgress(
            @PathVariable("id") Long id,
            @Valid @RequestBody ProgressUpdateRequest request,
            Authentication auth) {
        Long requesterId = Long.valueOf(auth.getName());

        return enrollmentRepository.findById(id)
                .map(enrollment -> {
                    if (!enrollment.getUserId().equals(requesterId)) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN).<Enrollment>build();
                    }
                    enrollment.setProgress(request.getProgress());
                    return ResponseEntity.ok(enrollmentRepository.save(enrollment));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
