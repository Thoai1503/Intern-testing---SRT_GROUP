package com.thoai.testing.todo.dto;

import com.thoai.testing.todo.entity.TodoStatus;

import jakarta.validation.constraints.NotNull;

public record TodoStatusUpdateRequest(
    @NotNull(message = "Status is required")
    TodoStatus status
) {
}