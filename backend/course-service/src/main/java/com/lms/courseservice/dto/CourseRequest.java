package com.lms.courseservice.dto;

import jakarta.validation.constraints.*;

public record CourseRequest(
    @NotBlank @Size(max=255) String title,
    @NotBlank @Size(max=255) String description,
    @Size(max=255) String instructor, Long instructorId, Long categoryId,
    @Pattern(regexp="Beginner|Intermediate|Advanced") String difficulty,
    @Size(max=60) String language, @Size(max=8000) String details, @Size(max=4000) String objectives,
    @Size(max=4000) String prerequisites, @Size(max=4000) String audience, Boolean published
) {}
