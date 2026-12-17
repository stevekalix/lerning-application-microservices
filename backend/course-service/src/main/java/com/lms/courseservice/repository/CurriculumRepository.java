package com.lms.courseservice.repository;

import com.lms.courseservice.model.Catalog.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.*;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Repository
public class CurriculumRepository {
    private final JdbcTemplate db;
    private static final String SUMMARY = """
        SELECT c.course_id,c.title,c.description,COALESCE(i.name,c.instructor) instructor,c.instructor_id,
          k.name category,c.category_id,c.difficulty,c.language,c.published,c.demo,
          COALESCE(d.minutes,0) minutes,COALESCE(d.lesson_count,0) lesson_count
        FROM courses c
        LEFT JOIN categories k ON k.id=c.category_id
        LEFT JOIN instructors i ON i.id=c.instructor_id
        LEFT JOIN (SELECT m.course_id,SUM(l.minutes) minutes,COUNT(l.id) lesson_count
          FROM course_modules m JOIN lessons l ON l.module_id=m.id GROUP BY m.course_id) d ON d.course_id=c.course_id
        """;
    private static final String QUIZ = """
        SELECT q.id,q.module_id,q.prompt,q.option_a,q.option_b,r.selection,r.correct,
          CASE WHEN r.id IS NOT NULL THEN q.answer END answer,
          CASE WHEN r.id IS NOT NULL THEN q.explanation END explanation
        FROM questions q JOIN course_modules m ON m.id=q.module_id
        LEFT JOIN quiz_results r ON r.question_id=q.id AND r.user_id=?
        WHERE m.course_id=?
        """;

    public CurriculumRepository(JdbcTemplate db) { this.db=db; }

    private <T> List<T> rows(Class<T> type, String sql, Object... args) {
        return db.query(sql,DataClassRowMapper.newInstance(type),args);
    }

    private <T> T one(Class<T> type, String sql, Object... args) {
        return rows(type,sql,args).stream().findFirst().orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    public List<Summary> catalog(boolean admin) {
        return rows(Summary.class,SUMMARY+(admin ? "" : " WHERE c.published=1")+" ORDER BY c.title");
    }
    public Summary summary(long id) { return one(Summary.class,SUMMARY+" WHERE c.course_id=?",id); }
    public List<Category> categories() { return rows(Category.class,"SELECT * FROM categories ORDER BY name"); }
    public List<Instructor> instructors() { return rows(Instructor.class,"SELECT * FROM instructors ORDER BY name"); }
    public Instructor instructor(long id) { return one(Instructor.class,"SELECT * FROM instructors WHERE id=?",id); }
    public List<Review> reviews(long courseId) {
        return rows(Review.class,"SELECT id,body,demo FROM reviews WHERE course_id=? ORDER BY id LIMIT 20",courseId);
    }
    public Outline outline(long id) {
        return new Outline(rows(CourseModule.class,"SELECT * FROM course_modules WHERE course_id=? ORDER BY position_no",id),
            rows(LessonHeader.class,"""
                SELECT l.id,l.module_id,l.position_no,l.title,l.minutes FROM lessons l
                JOIN course_modules m ON l.module_id=m.id WHERE m.course_id=? ORDER BY m.position_no,l.position_no
                """,id));
    }
    public List<LessonRef> lessonIndex(List<Long> ids, boolean admin) {
        if (ids.isEmpty()) return List.of();
        return new NamedParameterJdbcTemplate(db).query("""
            SELECT c.course_id,l.id lesson_id FROM courses c
            LEFT JOIN course_modules m ON m.course_id=c.course_id
            LEFT JOIN lessons l ON l.module_id=m.id WHERE c.course_id IN (:ids)
            """ + (admin ? "" : " AND c.published=1") + " ORDER BY m.position_no,l.position_no",
            Map.of("ids",ids),DataClassRowMapper.newInstance(LessonRef.class));
    }
    public Lesson lesson(long courseId,long lessonId) {
        return one(Lesson.class,"SELECT l.* FROM lessons l JOIN course_modules m ON m.id=l.module_id WHERE m.course_id=? AND l.id=?",courseId,lessonId);
    }
    public List<Question> questions(long courseId) {
        return rows(Question.class,"SELECT q.* FROM questions q JOIN course_modules m ON m.id=q.module_id WHERE m.course_id=? ORDER BY m.position_no,q.id",courseId);
    }
    public List<QuizItem> quiz(long id,long user) {
        return rows(QuizItem.class,QUIZ+" ORDER BY m.position_no,q.id",user,id);
    }
    @Transactional
    public QuizItem grade(long id,long question,long user,int selection) {
        Question q = one(Question.class,"SELECT q.* FROM questions q JOIN course_modules m ON m.id=q.module_id WHERE m.course_id=? AND q.id=? FOR UPDATE",id,question);
        boolean correct = q.answer()==selection;
        db.update("""
            INSERT INTO quiz_results(user_id,question_id,selection,correct) VALUES(?,?,?,?)
            ON DUPLICATE KEY UPDATE selection=?,correct=?,submitted_at=CURRENT_TIMESTAMP
            """,user,question,selection,correct,selection,correct);
        return one(QuizItem.class,QUIZ+" AND q.id=?",user,id,question);
    }
}
