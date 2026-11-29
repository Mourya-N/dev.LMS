CREATE TABLE files (
    id VARCHAR(36) PRIMARY KEY,
    content_id VARCHAR(36) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100),               -- e.g., 'pdf', 'docx', 'pptx', 'xls'
    file_url TEXT NOT NULL,              -- S3/Cloud/local storage link
    file_size BIGINT NOT NULL DEFAULT 0,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_content_file FOREIGN KEY (content_id)
        REFERENCES contents(id)
        ON DELETE CASCADE
);


--| Column        | Description                                |
--| ------------- | ------------------------------------------ |
--| `id`          | UUID for the file                          |
--| `content_id`  | Links to the content (recorded/live class) |
--| `file_name`   | Original name of the file                  |
--| `file_type`   | For UI filtering or validation             |
--| `file_url`    | Direct link (e.g., AWS S3 URL)             |
--| `uploaded_at` | Timestamp                                  |
