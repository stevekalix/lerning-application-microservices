package com.lms.courseservice.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name="courses")
public class Course {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    public Long courseId;
    public String title;
    public String description;
    public String instructor;
    public Long categoryId;
    public Long instructorId;
    public String language;
    public String difficulty;
    @Column(columnDefinition="TEXT") public String details;
    @Column(columnDefinition="TEXT") public String objectives;
    @Column(columnDefinition="TEXT") public String prerequisites;
    @Column(columnDefinition="TEXT") public String audience;
    public boolean published;
    public boolean demo;
    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;
}
