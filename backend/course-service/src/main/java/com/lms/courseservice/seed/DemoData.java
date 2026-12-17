package com.lms.courseservice.seed;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import com.lms.courseservice.seed.Curriculum.*;

@Component
@Profile("dev & !prod & !production")
public class DemoData {
    private final JdbcTemplate db;

    public DemoData(JdbcTemplate db) { this.db=db; }

    private static final String[] STAFF={
        "Meera Nair|Java Application Engineer","Ari Wells|JVM Platform Lead","Samir Malik|Backend Developer",
        "Lena Park|Python Engineer","Camila Costa|Web Developer","Tara Chen|Frontend Architect",
        "Anil Roy|Design Systems Engineer","Nora Yusuf|API Engineer","Mateo Silva|Service Reliability Engineer",
        "Hana Ito|Database Developer","Rohan Das|Data Systems Lecturer","June Okeke|Algorithms Instructor",
        "Erik Holm|Computer Science Tutor","Aisha Shah|Applied Data Scientist","Theo Price|Machine Learning Engineer",
        "Nina Kapoor|Cloud Architect","Dylan Kim|Infrastructure Engineer","Riya Bose|Delivery Platform Lead",
        "Alex Morgan|Privacy Program Lead","Zoe Tan|Mobile Software Engineer","Omar Ali|Mobile Quality Engineer",
        "Leah Rao|Test Automation Lead","Vera Lin|Distributed Systems Architect","Dev Patel|Computing Lecturer",
        "Mira Stone|Technical Interview Coach"
    };

    private void staff(List<Subject> all) {
        var names=new TreeMap<Integer,String>();
        for (var subject:all) names.put(subject.category(),subject.name());
        names.forEach((id,name) -> db.update("INSERT INTO categories(id,name) VALUES(?,?)",id,name));
        for (int n=0;n<STAFF.length;n++) {
            int key=n;
            var courses=all.stream().filter(s->s.instructor()==key).toList();
            var fields=STAFF[n].split("\\|");
            var expertise=courses.stream().map(Subject::name).distinct().collect(Collectors.joining(", "));
            String bio=fields[0]+" teaches "+courses.get(0).title()+" and "+courses.get(1).title()+
                ". Their workshops pair short worked examples with project reviews, including "+courses.get(2).cases().get(1).topic().toLowerCase(Locale.ROOT)+".";
            db.update("INSERT INTO instructors(id,name,designation,biography,expertise,demo) VALUES(?,?,?,?,?,1)",
                n+1,fields[0],fields[1],bio,expertise);
        }
    }

    private void batch(String sql,List<Object[]> rows) {
        db.batchUpdate(sql,rows,150,(ps,row)->{
            for(int i=0;i<row.length;i++) ps.setObject(i+1,row[i]);
        });
    }

    void insert(boolean expansion) throws IOException {
        var all=Curriculum.load();
        if (!expansion) staff(all);
        var courses=new ArrayList<Object[]>();
        var modules=new ArrayList<Object[]>();
        var lessons=new ArrayList<Object[]>();
        var quiz=new ArrayList<Object[]>();
        var reviews=new ArrayList<Object[]>();
        for (int n=0;n<(expansion?100:10);n++) {
            var s=all.get(n);
            long id=700100-n;
            // In light mode only the first three review authors per course have enrollments.
            for (int j=expansion && n<10?3:0;j<(expansion?5:3);j++) {
                int student=n<10 && j<3?Math.floorMod(n-3*j,10):100+Math.floorMod(n-20*j,100);
                String topic=s.cases().get(j).topic();
                String body=switch(j) {
                    case 0 -> "The "+topic+" example gave me a concrete starting point for the project.";
                    case 1 -> "I had to repeat the exercise on "+topic+" before I could explain my answer.";
                    case 2 -> "I would like an extra practice problem after "+topic+".";
                    case 3 -> "Comparing two possible results made "+topic+" much clearer.";
                    default -> "The final checkpoint helped me connect "+topic+" with the opening example.";
                };
                reviews.add(new Object[]{id*10+j, id,800000-student,body});
            }
            if (expansion && n<10) continue;
            String name=STAFF[s.instructor()].split("\\|")[0];
            var created=LocalDateTime.now().minusDays(240+n);
            courses.add(new Object[]{id,s.title(),s.project(),name,s.category(),s.instructor()+1,s.level(),
                s.project()+" Work through five practical decisions covering "+s.topics()+". Test each prediction against a common mistake and use the final checkpoints to review your solution.",
                "Apply "+s.topics()+". "+s.project(),
                s.level().equals("Beginner")?"Basic computer literacy and an interest in "+s.name():"Working knowledge of "+s.name()+" and experience completing a small project",
                "Learners practicing "+s.name()+" through a project on "+s.title(),created,created.plusDays(30+n%12)});
            for (int m=0;m<5;m++) {
                long module=id*10+m+1;
                var c=s.cases().get(m);
                modules.add(new Object[]{module,id,m+1,c.topic()});
                int k=0;
                for (var l:Curriculum.readings(s,m)) {
                    long lesson=id*100+m*4+(++k);
                    lessons.add(new Object[]{lesson,module,k,l.title(),4+k+(n+m)%4,l.description(),l.goal(),l.text(),l.resource(),l.exercise()});
                }
                var other=s.cases().get((m+2)%5);
                addQuestion(quiz,module,0,c.topic()+" — what follows in this case? "+c.example(),c.result(),c.mistake(),c.why());
                addQuestion(quiz,module,1,"Which case best illustrates "+c.topic().toLowerCase(Locale.ROOT)+" in "+s.title()+"?",
                    c.example(),other.example(),c.why()+" The alternative illustrates "+other.topic().toLowerCase(Locale.ROOT)+".");
            }
        }
        batch("""
            INSERT INTO courses(course_id,title,description,instructor,category_id,instructor_id,difficulty,details,
            objectives,prerequisites,audience,created_at,updated_at,demo,published) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,1,1)
            """,courses);
        batch("INSERT INTO course_modules(id,course_id,position_no,title) VALUES(?,?,?,?)",modules);
        batch("""
            INSERT INTO lessons(id,module_id,position_no,title,minutes,description,objectives,material,example,exercise)
            VALUES(?,?,?,?,?,?,?,?,?,?)
            """,lessons);
        batch("INSERT INTO questions(id,module_id,prompt,option_a,option_b,answer,explanation) VALUES(?,?,?,?,?,?,?)",quiz);
        batch("INSERT INTO reviews(id,course_id,user_id,body,demo) VALUES(?,?,?,?,1)",reviews);
    }

    private void addQuestion(List<Object[]> rows,long module,int offset,String prompt,String answer,String alternative,String why) {
        int correct=Math.floorMod(prompt.hashCode(),2);
        rows.add(new Object[]{module*10+offset,module,prompt,correct==0?answer:alternative,correct==0?alternative:answer,correct,why});
    }
}
