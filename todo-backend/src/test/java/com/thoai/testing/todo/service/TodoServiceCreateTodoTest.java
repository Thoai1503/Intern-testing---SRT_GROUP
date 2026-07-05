package com.thoai.testing.todo.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.thoai.testing.todo.dto.TodoRequest;
import com.thoai.testing.todo.entity.TodoItem;
import com.thoai.testing.todo.entity.TodoStatus;
import com.thoai.testing.todo.exception.DuplicateTodoTitleException;
import com.thoai.testing.todo.repository.TodoRepository;

@ExtendWith(MockitoExtension.class)
class TodoServiceCreateTodoTest {

    @Mock
    private TodoRepository todoRepository;

    @InjectMocks
    private TodoService todoService;

    @Test
    void createTodo_shouldSaveWithNormalizedFields_whenInputIsValid() {
        LocalDateTime deadline = LocalDateTime.of(2026, 7, 20, 14, 30);
        TodoRequest request = new TodoRequest(
            "  Learn Spring Boot  ",
            "  Practice service unit test  ",
            TodoStatus.TODO,
            2,
            deadline
        );

        when(todoRepository.existsByNormalizedTitle("Learn Spring Boot")).thenReturn(false);
        when(todoRepository.save(any(TodoItem.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TodoItem created = todoService.createTodo(request);

        ArgumentCaptor<TodoItem> captor = ArgumentCaptor.forClass(TodoItem.class);
        verify(todoRepository).save(captor.capture());

        TodoItem savedItem = captor.getValue();
        assertThat(savedItem.getTitle()).isEqualTo("Learn Spring Boot");
        assertThat(savedItem.getDescription()).isEqualTo("Practice service unit test");
        assertThat(savedItem.getStatus()).isEqualTo(TodoStatus.TODO);
        assertThat(savedItem.getPriority()).isEqualTo(2);
        assertThat(savedItem.getDeadlineAt()).isEqualTo(deadline);

        assertThat(created.getTitle()).isEqualTo("Learn Spring Boot");
    }

    @Test
    void createTodo_shouldSetDescriptionToNull_whenDescriptionIsBlank() {
        TodoRequest request = new TodoRequest(
            "Refactor frontend",
            "   ",
            TodoStatus.IN_PROGRESS,
            3,
            null
        );

        when(todoRepository.existsByNormalizedTitle("Refactor frontend")).thenReturn(false);
        when(todoRepository.save(any(TodoItem.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TodoItem created = todoService.createTodo(request);

        assertThat(created.getDescription()).isNull();
        verify(todoRepository).save(any(TodoItem.class));
    }

    @Test
    void createTodo_shouldThrowExceptionAndNotSave_whenTitleAlreadyExists() {
        TodoRequest request = new TodoRequest(
            "  Duplicate title  ",
            "any",
            TodoStatus.TODO,
            1,
            null
        );

        when(todoRepository.existsByNormalizedTitle("Duplicate title")).thenReturn(true);

        assertThatThrownBy(() -> todoService.createTodo(request))
            .isInstanceOf(DuplicateTodoTitleException.class)
            .hasMessage("Todo title already exists: Duplicate title");

        verify(todoRepository, never()).save(any(TodoItem.class));
    }
}
