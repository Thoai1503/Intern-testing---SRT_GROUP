package com.thoai.testing.todo.exception;

public class InvalidDateTimeException extends RuntimeException {
        public InvalidDateTimeException() {
        	super("Thời gian hết hạn không hợp lệ. Vui lòng chọn sau mốc thời gian hiện tại");
        }
}
