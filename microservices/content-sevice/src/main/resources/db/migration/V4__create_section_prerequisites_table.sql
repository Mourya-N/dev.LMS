CREATE TABLE section_prerequisites (
    section_id VARCHAR(36) NOT NULL,
    prerequisite_section_id VARCHAR(36) NOT NULL,
    PRIMARY KEY (section_id, prerequisite_section_id),
    FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE,
    FOREIGN KEY (prerequisite_section_id) REFERENCES sections(id) ON DELETE CASCADE
);
