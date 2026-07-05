package com.thoai.testing.todo.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.repository.query.Param;

import com.thoai.testing.todo.entity.TodoItem;
import com.thoai.testing.todo.entity.TodoStatus;

public interface TodoRepository extends JpaRepository<TodoItem, Long>, JpaSpecificationExecutor<TodoItem> {

    Page<TodoItem> findByStatus(TodoStatus status, Pageable pageable);

    Page<TodoItem> findByTitleContainingIgnoreCase(String keyword, Pageable pageable);

    Page<TodoItem> findByStatusAndTitleContainingIgnoreCase(TodoStatus status, String keyword, Pageable pageable);

    @Query("select count(t) > 0 from TodoItem t where lower(trim(t.title)) = lower(trim(:title))")
    boolean existsByNormalizedTitle(@Param("title") String title);
}