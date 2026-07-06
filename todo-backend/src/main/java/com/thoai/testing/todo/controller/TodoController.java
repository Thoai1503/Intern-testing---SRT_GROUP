package com.thoai.testing.todo.controller;

import java.time.LocalDateTime;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.thoai.testing.todo.dto.TodoRequest;
import com.thoai.testing.todo.dto.TodoResponse;
import com.thoai.testing.todo.dto.TodoStatusUpdateRequest;
import com.thoai.testing.todo.entity.DeadlineFilter;
import com.thoai.testing.todo.entity.TodoStatus;
import com.thoai.testing.todo.service.TodoService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/todos")
public class TodoController {

    private final TodoService todoService;

    public TodoController(TodoService todoService) {
        this.todoService = todoService;
    }

    @GetMapping
    public Page<TodoResponse> getTodos(
        @RequestParam(required = false) TodoStatus status,
        @RequestParam(required = false) DeadlineFilter deadlineFilter,
        @RequestParam(required = false) String keyword,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String direction
    ) {
        LocalDateTime requestTime = LocalDateTime.now();
        return todoService.getTodos(status, deadlineFilter, keyword, requestTime, page, size, sortBy, direction)
            .map(TodoResponse::fromEntity);
    }

    @GetMapping("/{id}")
    public TodoResponse getTodo(@PathVariable Long id) {
        return TodoResponse.fromEntity(todoService.getTodo(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TodoResponse createTodo(@Valid @RequestBody TodoRequest request) {
    	LocalDateTime requestTime = LocalDateTime.now();
 
        return TodoResponse.fromEntity(todoService.createTodo(request,requestTime));
    }

    @PutMapping("/{id}")
    public TodoResponse updateTodo(@PathVariable Long id, @Valid @RequestBody TodoRequest request) {
        return TodoResponse.fromEntity(todoService.updateTodo(id, request));
    }

    @PatchMapping("/{id}/status")
    public TodoResponse updateStatus(@PathVariable Long id, @Valid @RequestBody TodoStatusUpdateRequest request) {
        return TodoResponse.fromEntity(todoService.updateStatus(id, request.status()));
    }

    @PatchMapping("/{id}/toggle-completion")
    public TodoResponse toggleCompletion(@PathVariable Long id) {
        return TodoResponse.fromEntity(todoService.toggleCompletion(id));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTodo(@PathVariable Long id) {
        todoService.deleteTodo(id);
    }
}