package com.lms.enrollmentservice.seed;

import java.time.LocalDateTime;
import java.util.ArrayList;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Profile("dev & !prod & !production")
public class DemoData {
    private final JdbcTemplate db;
    public DemoData(JdbcTemplate db) { this.db=db; }

    void insert(boolean expansion) {
        var enrollments=new ArrayList<Object[]>();
        var lessons=new ArrayList<Object[]>();
        var notes=new ArrayList<Object[]>();
        var saved=new ArrayList<Object[]>();
        String[] reflections={
            "Try the exercise without looking at the example. Explain each decision aloud.",
            "Keep an input that almost works and compare it with the passing case.",
            "Write down the assumption behind the solution before changing the example.",
            "Revisit the worked example and build a smaller test case.",
            "Compare the alternative with the solution and record where their outputs differ."
        };
        for (int s=0;s<(expansion?200:10);s++) {
            long user=800000-s;
            for (int j=expansion && s<10 ? 3:0;j<(expansion?5:3);j++) {
                int index=s<10 ? (j<3 ? (s+j*3)%10 : 10+(s+j*13)%90) : (s+20*j)%100;
                long course=700100-index;
                long id=900000-5*s-j;
                int done=(11*s+6*j)%21;
                var end=LocalDateTime.now().minusDays((s+j)%20+1);
                enrollments.add(new Object[]{id,user,course,done*5,done==0?null:course*100+Math.min(20,done+1),done==20?end:null});
                for (int n=1;n<=done;n++) lessons.add(new Object[]{id,course*100+n,end.minusDays(done-n)});
                if (done>0) notes.add(new Object[]{id,"Demo note · Lesson "+done+"\n"+reflections[(s+j)%reflections.length]});
                if (j<2) saved.add(new Object[]{user,course,j==0 || s%2==0,j==1});
            }
        }
        db.batchUpdate("INSERT INTO enrollments(id,user_id,course_id,progress,last_lesson_id,completed_at,demo) VALUES(?,?,?,?,?,?,1)",enrollments);
        db.batchUpdate("INSERT INTO lesson_completions(enrollment_id,lesson_id,completed_at) VALUES(?,?,?)",lessons,500,
            (ps,row)->{ps.setObject(1,row[0]);ps.setObject(2,row[1]);ps.setObject(3,row[2]);});
        db.batchUpdate("INSERT INTO learning_notes(enrollment_id,body) VALUES(?,?)",notes);
        db.batchUpdate("INSERT INTO saved_courses(user_id,course_id,bookmarked,favourite) VALUES(?,?,?,?)",saved);
    }
}
