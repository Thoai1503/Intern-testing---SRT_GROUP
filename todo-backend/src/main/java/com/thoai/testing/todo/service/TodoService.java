package com.thoai.testing.todo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import com.thoai.testing.todo.dto.TodoRequest;
import com.thoai.testing.todo.entity.DeadlineFilter;
import com.thoai.testing.todo.entity.TodoItem;
import com.thoai.testing.todo.entity.TodoStatus;
import com.thoai.testing.todo.exception.DuplicateTodoTitleException;
import com.thoai.testing.todo.exception.InvalidDateTimeException;
import com.thoai.testing.todo.exception.TodoNotFoundException;
import com.thoai.testing.todo.repository.TodoRepository;

@Service
public class TodoService {

    private final TodoRepository todoRepository;

    public TodoService(TodoRepository todoRepository) {
        this.todoRepository = todoRepository;
    }

    public Page<TodoItem> getTodos(
        TodoStatus status,
        DeadlineFilter deadlineFilter,
        String keyword,
        LocalDateTime requestTime,
        int page,
        int size,
        String sortBy,
        String direction
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(resolveDirection(direction), resolveSortBy(sortBy)));
        String normalizedKeyword = keyword == null ? null : keyword.trim();
        Specification<TodoItem> specification = buildFilterSpecification(status, normalizedKeyword);

        List<TodoItem> records = todoRepository.findAll(specification, pageable.getSort());
        List<TodoItem> filteredRecords = records.stream()
            .filter(todo -> matchesDeadlineFilter(todo, deadlineFilter, requestTime))
            .toList();

        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), filteredRecords.size());

        if (start >= filteredRecords.size()) {
            return new PageImpl<>(Collections.emptyList(), pageable, filteredRecords.size());
        }

        return new PageImpl<>(filteredRecords.subList(start, end), pageable, filteredRecords.size());
    }

    public TodoItem getTodo(Long id) {
        return todoRepository.findById(id)
            .orElseThrow(() -> new TodoNotFoundException(id));
    }

    public TodoItem createTodo(TodoRequest request,LocalDateTime requestTime) {
    	if( request.deadlineAt()!=null &&request.deadlineAt().isBefore(requestTime))  throw new InvalidDateTimeException();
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

    private Specification<TodoItem> buildFilterSpecification(
        TodoStatus status,
        String normalizedKeyword
    ) {
        return (root, query, criteriaBuilder) -> {
            List<jakarta.persistence.criteria.Predicate> predicates = new ArrayList<>();

            if (status != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), status));
            }

            if (StringUtils.hasText(normalizedKeyword)) {
                predicates.add(
                    criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("title")),
                        "%" + normalizedKeyword.toLowerCase() + "%"
                    )
                );
            }

            return criteriaBuilder.and(predicates.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };
    }

    private boolean matchesDeadlineFilter(TodoItem todo, DeadlineFilter deadlineFilter, LocalDateTime requestTime) {
        if (deadlineFilter == null) {
            return true;
        }

        LocalDateTime deadlineAt = todo.getDeadlineAt();
        if (deadlineAt == null) {
            return false;
        }

        if (deadlineFilter == DeadlineFilter.EXPIRED) {
            return deadlineAt.isBefore(requestTime);
        }

        return !deadlineAt.isBefore(requestTime);
    }
}