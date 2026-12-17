package com.lms.enrollmentservice.seed;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("dev & !prod & !production")
public class DemoLoader implements ApplicationRunner {
    private final JdbcTemplate db;
    private final DemoData data;
    private final String mode;

    public DemoLoader(JdbcTemplate db, DemoData data, @Value("${learnhub.seed:off}") String mode) {
        this.db = db;
        this.data = data;
        this.mode = mode;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        if (mode.equals("off")) return;
        if (!mode.equals("light") && !mode.equals("full")) throw new IllegalArgumentException("Use light, full or off");
        if (!"learnhub_enrollment_dev".equals(db.queryForObject("SELECT DATABASE()", String.class)))
            throw new IllegalStateException("Unexpected development database");
        if (!loaded("light")) {
            data.insert(false);
            db.update("INSERT INTO demo_batches(dataset) VALUES ('light')");
        }
        if (mode.equals("full") && !loaded("full")) {
            data.insert(true);
            db.update("INSERT INTO demo_batches(dataset) VALUES ('full')");
        }
    }

    private boolean loaded(String name) {
        return db.queryForObject("SELECT COUNT(*) FROM demo_batches WHERE dataset=?", Integer.class, name) == 1;
    }
}
