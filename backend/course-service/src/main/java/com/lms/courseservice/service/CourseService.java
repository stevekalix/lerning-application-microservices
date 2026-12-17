package com.lms.courseservice.service;

import com.lms.courseservice.dto.CourseRequest;
import com.lms.courseservice.model.Catalog.*;
import com.lms.courseservice.model.Course;
import com.lms.courseservice.repository.*;
import java.time.LocalDateTime;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CourseService {
    private final CourseRepository courses;
    private final CurriculumRepository content;
    private final RestTemplate http;

    public CourseService(CourseRepository courses, CurriculumRepository content, RestTemplate http) {
        this.courses = courses;
        this.content = content;
        this.http = http;
    }

    public boolean admin(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private Course lookup(long id) {
        return courses.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    public void ensureVisible(long id, Authentication auth) {
        if (!lookup(id).published && !admin(auth)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }

    public void checkAccess(long id, Authentication auth, String token) {
        ensureVisible(id,auth);
        if (admin(auth)) return;
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.AUTHORIZATION,token);
        boolean allowed;
        try {
            allowed = Boolean.TRUE.equals(http.exchange("http://enrollment-service/enrollments/mine/" + id,
                HttpMethod.GET,new HttpEntity<>(headers),Boolean.class).getBody());
        } catch (RestClientException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
        }
        if (!allowed) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    }

    public Overview get(long id, Authentication auth) {
        Course c = lookup(id);
        if (!c.published && !admin(auth)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return overview(c);
    }

    private Overview overview(Course c) {
        Summary s = content.summary(c.courseId);
        return new Overview(c.courseId,c.title,c.description,s.instructor(),c.instructorId,s.category(),
            c.categoryId,c.difficulty,c.language,c.published,c.demo,s.minutes(),s.lessonCount(),c.details,
            c.objectives,c.prerequisites,c.audience,c.createdAt,c.updatedAt,
            c.instructorId == null ? null : content.instructor(c.instructorId), content.reviews(c.courseId));
    }

    @Transactional
    public Overview save(Long id, CourseRequest r) {
        Course c = id == null ? new Course() : lookup(id);
        c.title = r.title().trim();
        c.description = r.description().trim();
        c.instructorId = r.instructorId();
        c.categoryId = r.categoryId();
        c.instructor = c.instructorId == null ? r.instructor() : content.instructor(c.instructorId).name();
        if (c.instructor == null || c.instructor.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        c.difficulty = r.difficulty() == null ? "Beginner" : r.difficulty();
        c.language = r.language() == null || r.language().isBlank() ? "English" : r.language();
        c.details = r.details();
        c.objectives = r.objectives();
        c.prerequisites = r.prerequisites();
        c.audience = r.audience();
        if (r.published() != null) c.published = r.published();
        else if (id == null) c.published = true;
        if (id == null) c.createdAt = LocalDateTime.now();
        c.updatedAt = LocalDateTime.now();
        return overview(courses.saveAndFlush(c));
    }

    public void remove(long id) { courses.delete(lookup(id)); }
}
