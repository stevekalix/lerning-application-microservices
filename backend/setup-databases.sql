-- LMS Database Setup Script
-- Run this in MySQL to create all required databases and users

-- Create databases
CREATE DATABASE IF NOT EXISTS user_db;
CREATE DATABASE IF NOT EXISTS course_db;
CREATE DATABASE IF NOT EXISTS enrollment_db;

-- Optionally create a dedicated user (use root/root123 for now)
-- FLUSH PRIVILEGES;

SELECT 'Databases created successfully!' AS Status;
SHOW DATABASES LIKE '%_db';

