package com.lms.courseservice.seed;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.core.io.ClassPathResource;

/** Each authored case is a rule, concrete input, outcome, misconception and rationale. */
final class Curriculum {
    record Case(String topic, String example, String result, String mistake, String why) {
        static Case parse(String row) {
            var fields=row.split("\\|",-1);
            if (fields.length!=5 || Arrays.stream(fields).anyMatch(String::isBlank) || fields[2].equals(fields[3]))
                throw new IllegalArgumentException("Check curriculum row "+row);
            return new Case(fields[0],fields[1],fields[2],fields[3],fields[4]);
        }
    }
    record Subject(int category,String name,String title,String project,int instructor,String level,List<Case> cases) {
        String topics() { return cases.stream().map(Case::topic).collect(Collectors.joining(", ")); }
    }
    record Reading(String title,String description,String goal,String text,String resource,String exercise) {}
    static final int[] COUNTS={10,8,10,8,6,8,8,6,6,5,6,5,4,5,5};
    static final String[] LABS={
        "Add a small Java test that checks a normal value and a boundary. Predict whether each expression compiles before running it.",
        "Build a short Python session with two inputs. Record both the returned value and its type, including any exception.",
        "Make a minimal browser example. Change one property, then compare the rendered result and keyboard behavior.",
        "Write a service contract with one accepted case and one failure case. Name the observable output of each.",
        "Make a three-row table on paper. Add a duplicate or a missing field, then trace what your rule allows.",
        "Draw the structure before and after one operation. Label each comparison and count how much work the operation needs.",
        "Construct a four-observation example. Keep units visible and check your conclusion after changing one observation.",
        "Sketch a small deployment with two workloads. Double demand for one workload and revisit your choice.",
        "Draw the sequence of steps in a delivery pipeline. Identify a signal you could use to verify each transition.",
        "Write a short review checklist for a fictional team using synthetic records. Explain whose information each decision affects.",
        "Sketch two consecutive screen states. Identify which values persist and how a learner would observe a change.",
        "Turn the scenario into a named test. State the precondition, action and expected observation separately.",
        "Draw two components and trace one request. Change the traffic assumptions and identify any new limits.",
        "Work through a second small example on paper, recording every intermediate value or transition.",
        "Give a 60-second explanation to a peer. Ask which assumption was unclear and revise that part using a specific example."
    };

    static List<Subject> load() throws IOException {
        var first=new ArrayList<Subject>();
        var rest=new ArrayList<Subject>();
        int ordinal=0;
        for (int k=1;k<=COUNTS.length;k++) {
            var file=new ClassPathResource("demo/subject-"+k+".txt");
            var rows=file.getContentAsString(StandardCharsets.UTF_8).lines().filter(line -> !line.isBlank()).toList();
            if (rows.size()!=1+6*COUNTS[k-1]) throw new IllegalArgumentException(file.getFilename());
            for (int j=0;j<COUNTS[k-1];j++) {
                int start=1+6*j;
                String[] heading=rows.get(start).split("\\|");
                var cases=rows.subList(start+1,start+6).stream().map(Case::parse).toList();
                String level=j<2 ? "Beginner" : j<5 ? "Intermediate" : "Advanced";
                var course=new Subject(k,rows.get(0),heading[0],heading[1],ordinal++/4,level,cases);
                // A small installation gets a cross-section of the full library.
                (j==0 && k<=10 ? first : rest).add(course);
            }
        }
        first.addAll(rest);
        return first;
    }

    static List<Reading> readings(Subject course,int index) {
        Case c=course.cases.get(index);
        Case next=course.cases.get((index+1)%5);
        String topic=c.topic;
        String lab=LABS[course.category-1];
        String outcome="The expected outcome is “"+c.result+"”.";
        String explanation=c.why+" "+outcome;
        String probe=switch (course.category) {
            case 1,2,3,11 -> "Trace evaluation in order. Separate a value produced by an expression from changes to the surrounding state.";
            case 5,6,7,14 -> "Write down the input, mark the operation, then compare the intermediate values with the expected result. Keep the order of operations explicit.";
            case 4,8,9,13 -> "Identify the component responsible for the decision and the signal visible to its caller. Separate the intended result from any timing assumption.";
            case 10 -> "Separate the stated duty from assumptions about what a team might need later. Record the minimum information required to support the decision.";
            default -> "State an observable success criterion before examining the outcome. A claim is useful only when another person can check it.";
        };
        return List.of(
            new Reading(topic+" in context", "Study the rule behind “"+c.example+"”.",
                "Explain "+topic.toLowerCase(Locale.ROOT)+" in your own words.",
                c.why+"\n\nConsider this case: "+c.example+". "+outcome+
                " In the course project, use this result as a reference when comparing alternatives. "+course.project,
                c.example,"Without looking at the example, use "+topic+" to explain why “"+c.result+"” follows. Name one assumption you used."),
            new Reading("Worked example · "+topic,"Follow a concrete decision from input to outcome.",
                "Predict the result of “"+c.example+"” before checking it.",
                probe+"\n\nStart with “"+c.example+"”. "+explanation+" Keep this example as a baseline. If a new case gives another result, check whether the same conditions still hold.",
                c.example+"\nExpected: "+c.result,lab+" Apply "+topic+" to “"+c.example+"”."),
            new Reading("Misconception lab · "+topic,"Examine the alternative “"+c.mistake+"”.",
                "Distinguish “"+c.result+"” from “"+c.mistake+"”.",
                "A reviewer suggests “"+c.mistake+"” for the case below. Test that suggestion against the rule. "+c.why+
                "\n\nThe proposed outcome conflicts with this condition. Replace it with “"+c.result+"” and document the decisive difference. Keep a record of both predictions so a later change is easy to check.",
                c.example+"\nRejected prediction: "+c.mistake,
                "For "+topic+", change one condition in “"+c.example+"”. Can you make the rejected prediction true? If it cannot be true, explain which constraint prevents it."),
            new Reading("Project checkpoint · "+topic,"Connect "+topic+" to "+next.topic.toLowerCase(Locale.ROOT)+".",
                "Apply two principles to the project and justify each decision.",
                course.project+"\n\nFirst decision — "+topic+". "+explanation+
                "\n\nSecond decision — "+next.topic+". "+next.why+" In the second case expect “"+next.result+"”. The two examples test different assumptions. Keep separate checks so you can tell which decision needs revision.",
                "A. "+c.example+"\nB. "+next.example,
                "Create a two-part solution for "+course.title+". Supply one new example of "+topic+" and another of "+next.topic+". State what evidence would change your conclusion.")
        );
    }
}
