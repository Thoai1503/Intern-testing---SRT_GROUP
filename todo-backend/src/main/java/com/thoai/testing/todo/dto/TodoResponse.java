package com.thoai.testing.todo.dto;

import java.time.LocalDateTime;

import com.thoai.testing.todo.entity.TodoItem;
import com.thoai.testing.todo.entity.TodoStatus;

public record TodoResponse(
    Long id,
    String title,
    String description,
    TodoStatus status,
    Integer priority,
    LocalDateTime deadlineAt,
    LocalDateTime completedAt,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {

    public static TodoResponse fromEntity(TodoItem todoItem) {
        return new TodoResponse(
            todoItem.getId(),
            todoItem.getTitle(),
            todoItem.getDescription(),
            todoItem.getStatus(),
            todoItem.getPriority(),
            todoItem.getDeadlineAt(),
            todoItem.getCompletedAt(),
            todoItem.getCreatedAt(),
            todoItem.getUpdatedAt()
        );
    }
}