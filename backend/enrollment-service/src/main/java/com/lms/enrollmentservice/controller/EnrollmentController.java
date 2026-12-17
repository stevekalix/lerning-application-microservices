package com.lms.enrollmentservice.controller;

import com.lms.enrollmentservice.dto.*;
import com.lms.enrollmentservice.model.Enrollment;
import com.lms.enrollmentservice.model.Study.*;
import com.lms.enrollmentservice.service.StudyService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/enrollments")
public class EnrollmentController {
    private final StudyService service;
    public EnrollmentController(StudyService service) { this.service=service; }
    private long uid(Authentication auth) { return Long.parseLong(auth.getName()); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Enrollment enroll(@Valid @RequestBody EnrollmentRequest request, Authentication auth,
                             @RequestHeader("Authorization") String token) {
        return service.enroll(uid(auth),request.getCourseId(),token,false);
    }

    @GetMapping("/mine/{courseId}")
    public boolean exists(@PathVariable long courseId,Authentication auth) {
        return service.exists(uid(auth),courseId);
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN') or #userId.toString() == authentication.name")
    public List<Enrollment> list(@PathVariable Long userId,@RequestHeader("Authorization") String token) {
        return service.list(userId,token);
    }

    @PostMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public Enrollment assign(@PathVariable long userId,@Valid @RequestBody EnrollmentRequest request,
                             @RequestHeader("Authorization") String token) {
        return service.enroll(userId,request.getCourseId(),token,true);
    }

    @DeleteMapping("/user/{userId}/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void remove(@PathVariable long userId,@PathVariable long id) { service.remove(userId,id); }

    @PatchMapping("/{id}/progress")
    public Enrollment progress(@PathVariable long id, @Valid @RequestBody ProgressUpdateRequest request,
                               Authentication auth,@RequestHeader("Authorization") String token) {
        return service.manual(id,uid(auth),request.getProgress(),token);
    }

    @GetMapping("/{id}/study")
    public State study(@PathVariable long id,Authentication auth) { return service.state(id,uid(auth)); }

    @PutMapping("/{id}/lessons/{lesson}")
    public Enrollment visit(@PathVariable long id,@PathVariable long lesson,@RequestBody Visit request,
                            Authentication auth,@RequestHeader("Authorization") String token) {
        return service.visit(id,uid(auth),lesson,request.complete(),token);
    }

    @PutMapping("/{id}/note")
    public void note(@PathVariable long id,@Valid @RequestBody Note note,Authentication auth) {
        service.note(id,uid(auth),note.body());
    }

    @GetMapping("/saved")
    public List<Saved> saved(Authentication auth) { return service.saved(uid(auth)); }

    @PutMapping("/saved/{course}")
    public void save(@PathVariable long course,@RequestBody Flags flags,Authentication auth,
                     @RequestHeader("Authorization") String token) {
        service.save(uid(auth),course,flags,token);
    }
}
