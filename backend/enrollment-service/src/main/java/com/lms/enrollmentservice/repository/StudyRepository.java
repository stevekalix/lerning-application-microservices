package com.lms.enrollmentservice.repository;

import com.lms.enrollmentservice.model.Study.*;
import java.util.*;
import org.springframework.jdbc.core.*;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class StudyRepository {
    private final JdbcTemplate db;
    public StudyRepository(JdbcTemplate db) { this.db=db; }

    public List<Completion> completions(List<Long> enrollmentIds) {
        if (enrollmentIds.isEmpty()) return List.of();
        return new NamedParameterJdbcTemplate(db).query(
            "SELECT enrollment_id,lesson_id FROM lesson_completions WHERE enrollment_id IN (:ids)",
            Map.of("ids",enrollmentIds),DataClassRowMapper.newInstance(Completion.class));
    }
    public void complete(long enrollment,long lesson) {
        db.update("INSERT INTO lesson_completions(enrollment_id,lesson_id) VALUES(?,?)",enrollment,lesson);
    }
    public String note(long id) {
        return db.queryForList("SELECT body FROM learning_notes WHERE enrollment_id=?",String.class,id).stream().findFirst().orElse("");
    }
    public void note(long id,String body) {
        if (body.isBlank()) db.update("DELETE FROM learning_notes WHERE enrollment_id=?",id);
        else db.update("""
            INSERT INTO learning_notes(enrollment_id,body) VALUES(?,?)
            ON DUPLICATE KEY UPDATE body=?,updated_at=CURRENT_TIMESTAMP
            """,id,body,body);
    }
    public List<Saved> saved(long user) {
        return db.query("SELECT course_id,bookmarked,favourite FROM saved_courses WHERE user_id=?",
            DataClassRowMapper.newInstance(Saved.class),user);
    }
    public void save(long user,long course,Flags flags) {
        if (!flags.bookmarked() && !flags.favourite()) {
            db.update("DELETE FROM saved_courses WHERE user_id=? AND course_id=?",user,course);
        } else db.update("""
            INSERT INTO saved_courses(user_id,course_id,bookmarked,favourite) VALUES(?,?,?,?)
            ON DUPLICATE KEY UPDATE bookmarked=?,favourite=?
            """,user,course,flags.bookmarked(),flags.favourite(),flags.bookmarked(),flags.favourite());
    }
}
