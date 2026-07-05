package com.thoai.testing.todo.exception;

public class DuplicateTodoTitleException extends RuntimeException {

    public DuplicateTodoTitleException(String title) {
        super("Todo title already exists: " + title);
    }
}