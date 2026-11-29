CREATE TABLE students (
                          id BIGINT AUTO_INCREMENT PRIMARY KEY,
                          name VARCHAR(255) NOT NULL,
                          email VARCHAR(255) NOT NULL UNIQUE,
                          phone_number VARCHAR(255) NOT NULL,
                          password VARCHAR(255) NOT NULL,
                          is_deleted BOOLEAN DEFAULT FALSE,
                          organization_id VARCHAR(36) NOT NULL,
                          CONSTRAINT fk_students_organization
                              FOREIGN KEY (organization_id)
                                  REFERENCES organizations(id)
);
ALTER TABLE students
ADD created_by_admin_id VARCHAR(100);
