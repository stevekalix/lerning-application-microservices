package com.lms.courseservice.controller;

import com.lms.courseservice.dto.CourseRequest;
import com.lms.courseservice.model.Catalog.*;
import com.lms.courseservice.service.CourseService;
import com.lms.courseservice.repository.CurriculumRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/courses")
public class CourseController {
    private final CourseService service;
    private final CurriculumRepository content;

    public CourseController(CourseService service, CurriculumRepository content) {
        this.service = service;
        this.content = content;
    }

    @GetMapping
    public List<Summary> list(Authentication auth) { return content.catalog(service.admin(auth)); }

    @GetMapping("/{id}")
    public Overview get(@PathVariable long id, Authentication auth) { return service.get(id, auth); }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public Overview create(@Valid @RequestBody CourseRequest body) { return service.save(null, body); }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Overview update(@PathVariable long id, @Valid @RequestBody CourseRequest body) { return service.save(id,body); }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable long id) { service.remove(id); }

    @GetMapping("/categories")
    public List<Category> categories() { return content.categories(); }

    @GetMapping("/instructors")
    public List<Instructor> instructors() { return content.instructors(); }

    @GetMapping("/{id}/outline")
    public Outline outline(@PathVariable long id, Authentication auth) {
        service.ensureVisible(id,auth);
        return content.outline(id);
    }

    @PostMapping("/lesson-index")
    public List<LessonRef> index(@RequestBody List<Long> ids, Authentication auth) {
        return content.lessonIndex(ids,service.admin(auth));
    }

    @GetMapping("/{id}/lessons/{lessonId}")
    public Lesson lesson(@PathVariable long id, @PathVariable long lessonId,
                         @RequestHeader("Authorization") String bearer, Authentication auth) {
        service.checkAccess(id,auth,bearer);
        return content.lesson(id,lessonId);
    }

    @GetMapping("/{id}/quiz")
    public List<QuizItem> quiz(@PathVariable long id, @RequestHeader("Authorization") String bearer, Authentication auth) {
        service.checkAccess(id,auth,bearer);
        return content.quiz(id,Long.parseLong(auth.getName()));
    }

    @PostMapping("/{id}/quiz/{questionId}")
    public QuizItem answer(@PathVariable long id, @PathVariable long questionId,
                           @Valid @RequestBody Answer answer, @RequestHeader("Authorization") String bearer, Authentication auth) {
        service.checkAccess(id,auth,bearer);
        return content.grade(id,questionId,Long.parseLong(auth.getName()),answer.selection());
    }
}
