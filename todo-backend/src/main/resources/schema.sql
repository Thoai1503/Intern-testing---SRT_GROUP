DROP TABLE IF EXISTS todos;

CREATE TABLE todos (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'TODO',
    priority     TINYINT NOT NULL DEFAULT 2,
    deadline_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_todos_title_not_blank CHECK (CHAR_LENGTH(TRIM(title)) > 0),
    CONSTRAINT chk_todos_status CHECK (status IN ('TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED')),
    CONSTRAINT chk_todos_priority CHECK (priority BETWEEN 1 AND 4),
    CONSTRAINT chk_todos_completed_state CHECK (
        (status = 'DONE' AND completed_at IS NOT NULL)
        OR (status <> 'DONE' AND completed_at IS NULL)
    )
);

CREATE INDEX idx_todos_status ON todos (status);
CREATE INDEX idx_todos_deadline_at ON todos (deadline_at);
CREATE INDEX idx_todos_created_at ON todos (created_at);
CREATE INDEX idx_todos_status_deadline ON todos (status, deadline_at);
