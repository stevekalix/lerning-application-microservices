package com.lms.courseservice.seed;

import java.io.IOException;
import java.util.HashSet;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CurriculumTest {
    @Test
    void courseDistributionAndReadings() throws IOException {
        var courses = Curriculum.load();
        assertEquals(100, courses.size());
        assertEquals(100, courses.stream().map(Curriculum.Subject::title).distinct().count());
        assertEquals(100, courses.stream().map(Curriculum.Subject::project).distinct().count());
        assertEquals(10, courses.stream().limit(10).map(Curriculum.Subject::category).distinct().count());
        var texts = new HashSet<String>();
        int[] distribution = new int[15];
        for (var course : courses) {
            distribution[course.category() - 1]++;
            assertEquals(5, course.cases().size());
            for (int i=0; i<5; i++) {
                var lessons = Curriculum.readings(course, i);
                assertEquals(4, lessons.size());
                for (var lesson : lessons) {
                    assertTrue(texts.add(lesson.text()), lesson.title());
                    assertFalse(lesson.exercise().isBlank());
                    assertFalse(lesson.goal().isBlank());
                    assertFalse(lesson.resource().isBlank());
                }
            }
        }
        assertArrayEquals(new int[]{10,8,10,8,6,8,8,6,6,5,6,5,4,5,5}, distribution);
        assertEquals(2000, texts.size());
    }
}
