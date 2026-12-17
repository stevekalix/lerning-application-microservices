package com.lms.courseservice.repository;

import java.net.URI;
import java.util.*;
import com.lms.courseservice.model.Catalog.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Repository
@Transactional
public class AuthoringRepository {
    private static final Map<String,String> TABLES = Map.of(
        "modules","course_modules","lessons","lessons","questions","questions","categories","categories","instructors","instructors");
    private final JdbcTemplate db;
    public AuthoringRepository(JdbcTemplate db) { this.db = db; }

    // Table and column names come exclusively from the typed methods below.
    private void write(String table, Long id, String columns, Object... values) {
        if (id == null) {
            String slots = String.join(",",Collections.nCopies(values.length,"?"));
            db.update("INSERT INTO "+table+" ("+columns+") VALUES ("+slots+")", values);
        } else {
            Object[] args = Arrays.copyOf(values,values.length+1);
            args[values.length]=id;
            if (db.update("UPDATE "+table+" SET "+columns.replace(",","=?,")+"=? WHERE id=?",args)==0)
                throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
    }

    public void category(Category item) { write("categories",item.id(),"name",item.name().trim()); }
    public void instructor(Instructor item) {
        write("instructors",item.id(),"name,designation,biography,expertise",item.name().trim(),item.designation(),item.biography(),item.expertise());
    }
    public void module(CourseModule item) {
        write("course_modules",item.id(),"course_id,title,position_no",item.courseId(),item.title(),item.positionNo());
        touch(item.courseId());
    }
    public void lesson(Lesson item) {
        String video=item.videoUrl();
        if (video != null && !video.isBlank()) {
            try {
                var uri=URI.create(video);
                if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost()==null || uri.getUserInfo()!=null)
                    throw new IllegalArgumentException();
            } catch (IllegalArgumentException error) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST); }
        }
        write("lessons",item.id(),"module_id,position_no,title,minutes,description,objectives,material,example,exercise,video_url",
            item.moduleId(),item.positionNo(),item.title(),item.minutes(),item.description(),item.objectives(),item.material(),item.example(),item.exercise(),video);
        touchModule(item.moduleId());
    }
    public void question(Question item) {
        if (item.optionA().trim().equalsIgnoreCase(item.optionB().trim())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        write("questions",item.id(),"module_id,prompt,option_a,option_b,answer,explanation",
            item.moduleId(),item.prompt(),item.optionA(),item.optionB(),item.answer(),item.explanation());
        if (item.id()!=null) db.update("UPDATE quiz_results SET correct=(selection=?) WHERE question_id=?",item.answer(),item.id());
        touchModule(item.moduleId());
    }
    private void touch(long course) { db.update("UPDATE courses SET updated_at=CURRENT_TIMESTAMP WHERE course_id=?",course); }
    private void touchModule(long module) {
        db.update("UPDATE courses SET updated_at=CURRENT_TIMESTAMP WHERE course_id IN (SELECT course_id FROM course_modules WHERE id=?)",module);
    }

    public void delete(String kind,long id) {
        String table=TABLES.get(kind);
        if (table==null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        if (kind.equals("modules")) {
            db.update("UPDATE courses SET updated_at=CURRENT_TIMESTAMP WHERE course_id IN (SELECT course_id FROM course_modules WHERE id=?)",id);
        } else if (kind.equals("questions") || kind.equals("lessons")) {
            db.queryForList("SELECT module_id FROM "+table+" WHERE id=?", Long.class,id).forEach(this::touchModule);
        }
        if (db.update("DELETE FROM "+table+" WHERE id=?",id)==0) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
}
