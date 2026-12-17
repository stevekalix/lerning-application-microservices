CREATE TABLE categories (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 name VARCHAR(120) NOT NULL UNIQUE
);
CREATE TABLE instructors (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 name VARCHAR(120) NOT NULL,
 designation VARCHAR(160) NOT NULL,
 biography TEXT NOT NULL,
 expertise VARCHAR(500) NOT NULL,
 demo BIT NOT NULL DEFAULT 0
);
ALTER TABLE courses ADD COLUMN category_id BIGINT;
ALTER TABLE courses ADD COLUMN instructor_id BIGINT;
ALTER TABLE courses ADD CONSTRAINT fk_category FOREIGN KEY(category_id) REFERENCES categories(id);
ALTER TABLE courses ADD CONSTRAINT fk_instructor FOREIGN KEY(instructor_id) REFERENCES instructors(id);
ALTER TABLE courses ADD COLUMN difficulty VARCHAR(24) NOT NULL DEFAULT 'Beginner';
ALTER TABLE courses ADD COLUMN language VARCHAR(60) NOT NULL DEFAULT 'English';
ALTER TABLE courses ADD COLUMN details TEXT;
ALTER TABLE courses ADD COLUMN objectives TEXT;
ALTER TABLE courses ADD COLUMN prerequisites TEXT;
ALTER TABLE courses ADD COLUMN audience TEXT;
ALTER TABLE courses ADD COLUMN published BIT NOT NULL DEFAULT 1;
ALTER TABLE courses ADD COLUMN demo BIT NOT NULL DEFAULT 0;
ALTER TABLE courses ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL;
ALTER TABLE courses ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL;
CREATE INDEX ix_catalog ON courses(published,category_id,difficulty);
CREATE TABLE course_modules (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 course_id BIGINT NOT NULL,
 title VARCHAR(200) NOT NULL,
 position_no INT NOT NULL,
 FOREIGN KEY(course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
 UNIQUE(course_id, position_no)
);
CREATE TABLE lessons (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 module_id BIGINT NOT NULL,
 position_no INT NOT NULL,
 title VARCHAR(250) NOT NULL,
 minutes INT NOT NULL,
 description TEXT NOT NULL,
 objectives TEXT NOT NULL,
 material TEXT NOT NULL,
 example TEXT,
 exercise TEXT NOT NULL,
 video_url VARCHAR(2048),
 FOREIGN KEY(module_id) REFERENCES course_modules(id) ON DELETE CASCADE,
 UNIQUE(module_id, position_no)
);
CREATE TABLE questions (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 module_id BIGINT NOT NULL,
 prompt VARCHAR(500) NOT NULL,
 option_a TEXT NOT NULL,
 option_b TEXT NOT NULL,
 answer INT NOT NULL,
 explanation TEXT NOT NULL,
 FOREIGN KEY(module_id) REFERENCES course_modules(id) ON DELETE CASCADE
);
CREATE TABLE quiz_results (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 user_id BIGINT NOT NULL,
 question_id BIGINT NOT NULL,
 selection INT NOT NULL,
 correct BIT NOT NULL,
 submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
 FOREIGN KEY(question_id) REFERENCES questions(id) ON DELETE CASCADE,
 UNIQUE(user_id, question_id)
);
CREATE TABLE reviews (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 course_id BIGINT NOT NULL,
 user_id BIGINT NOT NULL,
 body TEXT NOT NULL,
 demo BIT NOT NULL DEFAULT 0,
 FOREIGN KEY(course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
 UNIQUE(course_id,user_id)
);
CREATE TABLE demo_batches (
 dataset VARCHAR(20) PRIMARY KEY,
 imported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
