CREATE UNIQUE INDEX ux_enrollment ON enrollments(user_id, course_id);
ALTER TABLE enrollments ADD COLUMN last_lesson_id BIGINT;
ALTER TABLE enrollments ADD COLUMN completed_at TIMESTAMP NULL;
ALTER TABLE enrollments ADD COLUMN demo BIT NOT NULL DEFAULT 0;
CREATE TABLE lesson_completions (
 enrollment_id BIGINT NOT NULL,
 lesson_id BIGINT NOT NULL,
 completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
 PRIMARY KEY(enrollment_id,lesson_id),
 FOREIGN KEY(enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE
);
CREATE TABLE learning_notes (
 enrollment_id BIGINT PRIMARY KEY,
 body TEXT NOT NULL,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
 FOREIGN KEY(enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE
);
CREATE TABLE saved_courses (
 user_id BIGINT NOT NULL,
 course_id BIGINT NOT NULL,
 bookmarked BIT NOT NULL DEFAULT 0,
 favourite BIT NOT NULL DEFAULT 0,
 PRIMARY KEY(user_id,course_id)
);
CREATE TABLE demo_batches (
 dataset VARCHAR(20) PRIMARY KEY,
 imported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
