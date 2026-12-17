-- Hibernate maps EnumType.STRING to the existing MySQL ENUM contract.
ALTER TABLE users MODIFY COLUMN role ENUM('STUDENT','ADMIN') NOT NULL;
