package com.lms.courseservice.model;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
import java.util.List;

// Immutable JDBC projections keep long lesson bodies and grading keys out of catalog reads.
public final class Catalog {
    private Catalog() {}
    public record Summary(long courseId, String title, String description, String instructor, Long instructorId,
                          String category, Long categoryId, String difficulty, String language, boolean published,
                          boolean demo, int minutes, int lessonCount) {}
    public record Overview(long courseId, String title, String description, String instructor, Long instructorId,
                           String category, Long categoryId, String difficulty, String language, boolean published,
                           boolean demo, int minutes, int lessonCount, String details, String objectives,
                           String prerequisites, String audience, LocalDateTime createdAt, LocalDateTime updatedAt,
                           Instructor profile, List<Review> reviews) {}
    public record Category(Long id, @NotBlank @Size(max=120) String name) {}
    public record Instructor(Long id, @NotBlank @Size(max=120) String name, @NotBlank @Size(max=160) String designation,
                             @NotBlank @Size(max=4000) String biography, @NotBlank @Size(max=500) String expertise, boolean demo) {}
    public record Review(long id, String body, boolean demo) {}
    public record CourseModule(Long id, @Positive long courseId, @Positive int positionNo,
                               @NotBlank @Size(max=200) String title) {}
    public record LessonHeader(long id, long moduleId, int positionNo, String title, int minutes) {}
    public record Outline(List<CourseModule> modules, List<LessonHeader> lessons) {}
    public record LessonRef(long courseId, Long lessonId) {}
    public record Lesson(Long id, @Positive long moduleId, @Positive int positionNo,
                         @NotBlank @Size(max=250) String title, @Min(1) @Max(600) int minutes,
                         @NotBlank @Size(max=4000) String description, @NotBlank @Size(max=4000) String objectives,
                         @NotBlank @Size(max=15000) String material, @Size(max=10000) String example,
                         @NotBlank @Size(max=4000) String exercise, @Size(max=2048) String videoUrl) {}
    public record Question(Long id, @Positive long moduleId, @NotBlank @Size(max=500) String prompt,
                           @NotBlank @Size(max=1000) String optionA, @NotBlank @Size(max=1000) String optionB,
                           @NotNull @Min(0) @Max(1) Integer answer, @NotBlank @Size(max=4000) String explanation) {}
    public record Answer(@NotNull @Min(0) @Max(1) Integer selection) {}
    public record QuizItem(long id, long moduleId, String prompt, String optionA, String optionB, Integer selection,
                           Boolean correct, Integer answer, String explanation) {}
}
