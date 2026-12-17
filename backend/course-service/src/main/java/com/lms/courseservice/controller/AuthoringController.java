package com.lms.courseservice.controller;

import com.lms.courseservice.model.Catalog.*;
import com.lms.courseservice.repository.*;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/courses/manage")
@PreAuthorize("hasRole('ADMIN')")
public class AuthoringController {
    private final AuthoringRepository editor;
    private final CurriculumRepository content;

    public AuthoringController(AuthoringRepository editor,CurriculumRepository content) {
        this.editor=editor;
        this.content=content;
    }

    @PostMapping("/categories")
    public void category(@Valid @RequestBody Category item) { editor.category(item); }
    @PostMapping("/instructors")
    public void instructor(@Valid @RequestBody Instructor item) { editor.instructor(item); }
    @PostMapping("/modules")
    public void module(@Valid @RequestBody CourseModule item) { editor.module(item); }
    @PostMapping("/lessons")
    public void lesson(@Valid @RequestBody Lesson item) { editor.lesson(item); }
    @PostMapping("/questions")
    public void question(@Valid @RequestBody Question item) { editor.question(item); }
    @GetMapping("/{courseId}/questions")
    public List<Question> questions(@PathVariable long courseId) { return content.questions(courseId); }
    @DeleteMapping("/{kind}/{id}")
    public void delete(@PathVariable String kind,@PathVariable long id) { editor.delete(kind,id); }
}
