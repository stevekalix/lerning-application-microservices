package com.lms.enrollmentservice.model;

import jakarta.validation.constraints.*;
import java.util.List;

public final class Study {
    private Study() {}
    public record Completion(long enrollmentId, long lessonId) {}
    public record Saved(long courseId, boolean bookmarked, boolean favourite) {}
    public record Flags(boolean bookmarked, boolean favourite) {}
    public record Visit(boolean complete) {}
    public record Note(@NotNull @Size(max=12000) String body) {}
    public record State(List<Long> completed, String note) {}
}
