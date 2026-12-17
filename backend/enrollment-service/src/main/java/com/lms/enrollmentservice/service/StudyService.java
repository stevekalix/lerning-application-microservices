package com.lms.enrollmentservice.service;

import com.lms.enrollmentservice.client.*;
import com.lms.enrollmentservice.model.Enrollment;
import com.lms.enrollmentservice.model.Study.*;
import com.lms.enrollmentservice.repository.*;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StudyService {
    private final EnrollmentRepository records;
    private final StudyRepository study;
    private final CourseClient courses;
    private final UserClient users;

    public StudyService(EnrollmentRepository records, StudyRepository study, CourseClient courses, UserClient users) {
        this.records=records;
        this.study=study;
        this.courses=courses;
        this.users=users;
    }

    private static ResponseStatusException missing() { return new ResponseStatusException(HttpStatus.NOT_FOUND); }

    private Map<Long,Set<Long>> index(List<Long> ids,String token) {
        Map<Long,Set<Long>> map = new HashMap<>();
        if (!ids.isEmpty()) for (var ref : courses.index(ids,token)) {
            var keys=map.computeIfAbsent(ref.courseId(),k -> new HashSet<>());
            if (ref.lessonId()!=null) keys.add(ref.lessonId());
        }
        return map;
    }

    private Set<Long> lessons(long course,String token) {
        var available=index(List.of(course),token).get(course);
        if (available==null) throw missing();
        return available;
    }

    public Enrollment enroll(long user,long course,String token,boolean assigned) {
        if (assigned && !users.get(user,token).active()) throw new ResponseStatusException(HttpStatus.CONFLICT);
        lessons(course,token);
        if (exists(user,course)) throw new ResponseStatusException(HttpStatus.CONFLICT);
        Enrollment item=new Enrollment();
        item.setUserId(user);
        item.setCourseId(course);
        return records.saveAndFlush(item);
    }

    public boolean exists(long user,long course) { return records.existsByUserIdAndCourseId(user,course); }

    private Enrollment owned(long id,long user) {
        return records.findByIdAndUserId(id,user).orElseThrow(StudyService::missing);
    }

    @Transactional
    public void remove(long user,long id) { records.delete(owned(id,user)); }

    private void progress(Enrollment item,int value) {
        item.setProgress(value);
        if (value!=100) item.completedAt=null;
        else if (item.completedAt==null) item.completedAt=LocalDateTime.now();
    }

    private void calculate(Enrollment item,Set<Long> available,Set<Long> completed) {
        if (available==null || available.isEmpty()) return;
        long count=completed.stream().filter(available::contains).count();
        progress(item,(int)(100L*count/available.size()));
        if (item.lastLessonId!=null && !available.contains(item.lastLessonId)) item.lastLessonId=null;
    }

    // Bulk reads avoid a remote request or a completion query for each course.
    @Transactional(readOnly=true)
    public List<Enrollment> list(long user,String token) {
        var all=records.findByUserId(user);
        var available=index(all.stream().map(Enrollment::getCourseId).toList(),token);
        var done=study.completions(all.stream().map(Enrollment::getId).toList()).stream()
            .collect(Collectors.groupingBy(Completion::enrollmentId,Collectors.mapping(Completion::lessonId,Collectors.toSet())));
        for (Enrollment item:all) calculate(item,available.get(item.getCourseId()),done.getOrDefault(item.getId(),Set.of()));
        return all;
    }

    @Transactional
    public Enrollment manual(long id,long user,int value,String token) {
        Enrollment item=owned(id,user);
        if (!lessons(item.getCourseId(),token).isEmpty()) throw new ResponseStatusException(HttpStatus.CONFLICT);
        progress(item,value);
        return item;
    }

    @Transactional
    public Enrollment visit(long id,long user,long lesson,boolean complete,String token) {
        Enrollment item=owned(id,user);
        var available=lessons(item.getCourseId(),token);
        if (!available.contains(lesson)) throw missing();
        item.lastLessonId=lesson;
        if (complete) {
            var done=study.completions(List.of(id)).stream().map(Completion::lessonId).collect(Collectors.toSet());
            if (done.add(lesson)) study.complete(id,lesson);
            calculate(item,available,done);
        }
        return item;
    }

    @Transactional
    public State state(long id,long user) {
        owned(id,user);
        return new State(study.completions(List.of(id)).stream().map(Completion::lessonId).toList(),study.note(id));
    }
    @Transactional
    public void note(long id,long user,String text) {
        owned(id,user);
        study.note(id,text);
    }
    public List<Saved> saved(long user) { return study.saved(user); }
    public void save(long user,long course,Flags flags,String token) {
        if (flags.bookmarked() || flags.favourite()) lessons(course,token);
        study.save(user,course,flags);
    }
}
