package com.lms.userservice.seed;

import java.time.LocalDateTime;
import java.util.ArrayList;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("dev & !prod & !production")
public class DemoData {
    private final Environment env;
    private final PasswordEncoder encoder;
    private final JdbcTemplate db;

    public DemoData(Environment env, PasswordEncoder encoder, JdbcTemplate db) {
        this.env = env;
        this.encoder = encoder;
        this.db = db;
    }

    private String password(String key) {
        String value = env.getRequiredProperty(key);
        if (value.isBlank() || value.length() < 16 || value.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
            throw new IllegalStateException(key + " requires 16 characters and at most 72 bytes");
        return value;
    }

    void insert(boolean expansion) {
        String learner = password("LEARNHUB_STUDENT_PASSWORD");
        var rows = new ArrayList<Object[]>();
        if (!expansion) {
            var first = password("LEARNHUB_ADMIN_ONE");
            var second = password("LEARNHUB_ADMIN_TWO");
            if (new java.util.HashSet<>(java.util.List.of(learner,first,second)).size() != 3)
                throw new IllegalStateException("Provide three distinct development passwords");
            rows.add(new Object[]{810001, "admin1@learnhub.example", encoder.encode(first), "ADMIN", "Demo Admin One", LocalDateTime.now()});
            rows.add(new Object[]{810002, "admin2@learnhub.example", encoder.encode(second), "ADMIN", "Demo Admin Two", LocalDateTime.now()});
        }
        String[] names = "Aditi Kai Maya Ravi Elena Isha Jordan Oliver Leila Vikram Priya Anya Lucas Zara Aarav Mina Daniel Neha Sara Felix".split(" ");
        String[] family = "Raman Chen Kumar Lee Patel Silva Das Okafor Shah Ali".split(" ");
        for (int i = expansion ? 10 : 0; i < (expansion ? 200 : 10); i++) {
            rows.add(new Object[]{800000-i, "student%03d@learnhub.example".formatted(i+1), encoder.encode(learner),
                "STUDENT", names[i % 20] + " " + family[i / 20], LocalDateTime.now().minusDays(90 + i%120)});
        }
        db.batchUpdate("INSERT INTO users(id,email,password_hash,role,full_name,created_at,demo) VALUES(?,?,?,?,?,?,1)",rows);
    }
}
