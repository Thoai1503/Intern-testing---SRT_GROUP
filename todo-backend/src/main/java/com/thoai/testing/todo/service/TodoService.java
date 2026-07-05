package com.thoai.testing.todo.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import com.thoai.testing.todo.dto.TodoRequest;
import com.thoai.testing.todo.entity.TodoItem;
import com.thoai.testing.todo.entity.TodoStatus;
import com.thoai.testing.todo.exception.DuplicateTodoTitleException;
import com.thoai.testing.todo.exception.TodoNotFoundException;
import com.thoai.testing.todo.repository.TodoRepository;

@Service
public class TodoService {

    private final TodoRepository todoRepository;

    public TodoService(TodoRepository todoRepository) {
        this.todoRepository = todoRepository;
    }

    public Page<TodoItem> getTodos(TodoStatus status, String keyword, int page, int size, String sortBy, String direction) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(resolveDirection(direction), resolveSortBy(sortBy)));
        String normalizedKeyword = keyword == null ? null : keyword.trim();

        if (status != null && StringUtils.hasText(normalizedKeyword)) {
            return todoRepository.findByStatusAndTitleContainingIgnoreCase(status, normalizedKeyword, pageable);
        }

        if (status != null) {
            return todoRepository.findByStatus(status, pageable);
        }

        if (StringUtils.hasText(normalizedKeyword)) {
            return todoRepository.findByTitleContainingIgnoreCase(normalizedKeyword, pageable);
        }

        return todoRepository.findAll(pageable);
    }

    public TodoItem getTodo(Long id) {
        return todoRepository.findById(id)
            .orElseThrow(() -> new TodoNotFoundException(id));
    }

    public TodoItem createTodo(TodoRequest request) {
        String normalizedTitle = request.title().trim();
        if (todoRepository.existsByNormalizedTitle(normalizedTitle)) {
            throw new DuplicateTodoTitleException(normalizedTitle);
        }

        TodoItem todoItem = new TodoItem();
        applyRequest(todoItem, request);
        return todoRepository.save(todoItem);
    }

    public TodoItem updateTodo(Long id, TodoRequest request) {
        TodoItem todoItem = getTodo(id);
        applyRequest(todoItem, request);
        return todoRepository.save(todoItem);
    }

    public TodoItem updateStatus(Long id, TodoStatus status) {
        TodoItem todoItem = getTodo(id);
        todoItem.setStatus(status);
        return todoRepository.save(todoItem);
    }

    public TodoItem toggleCompletion(Long id) {
        TodoItem todoItem = getTodo(id);
        todoItem.setStatus(todoItem.getStatus() == TodoStatus.DONE ? TodoStatus.TODO : TodoStatus.DONE);
        return todoRepository.save(todoItem);
    }

    public void deleteTodo(Long id) {
        TodoItem todoItem = getTodo(id);
        todoRepository.delete(todoItem);
    }

    private void applyRequest(TodoItem todoItem, TodoRequest request) {
        todoItem.setTitle(request.title().trim());
        todoItem.setDescription(normalizeDescription(request.description()));
        todoItem.setStatus(request.status());
        todoItem.setPriority(request.priority());
        todoItem.setDeadlineAt(request.deadlineAt());
    }

    private String normalizeDescription(String description) {
        if (!StringUtils.hasText(description)) {
            return null;
        }

        return description.trim();
    }

    private String resolveSortBy(String sortBy) {
        if (!StringUtils.hasText(sortBy)) {
            return "createdAt";
        }

        return switch (sortBy) {
            case "title" -> "title";
            case "status" -> "status";
            case "priority" -> "priority";
            case "deadlineAt" -> "deadlineAt";
            case "updatedAt" -> "updatedAt";
            default -> "createdAt";
        };
    }

    private Sort.Direction resolveDirection(String direction) {
        return "asc".equalsIgnoreCase(direction) ? Sort.Direction.ASC : Sort.Direction.DESC;
    }
}