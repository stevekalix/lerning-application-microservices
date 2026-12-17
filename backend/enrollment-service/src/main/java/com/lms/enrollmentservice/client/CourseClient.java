package com.lms.enrollmentservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "course-service")
public interface CourseClient {
    record LessonRef(long courseId, Long lessonId) {}
    @org.springframework.web.bind.annotation.PostMapping("/courses/lesson-index")
    java.util.List<LessonRef> index(@org.springframework.web.bind.annotation.RequestBody java.util.List<Long> courseIds,
                                   @RequestHeader("Authorization") String authorization);
}

