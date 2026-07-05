import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Todo, TodoStatus } from "../../service/todo";
import { deleteTodo, updateTodo, updateTodoStatus } from "../../service/todo";
import todoQuery from "../../query/todo";
import { message } from "antd";

interface TodoRowProps {
  todo: Todo;
}

function toDateTimeLocal(value?: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const pad = (num: number) => String(num).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDeadline(value?: string | null) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const pad = (num: number) => String(num).padStart(2, "0");
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function TodoRow({ todo }: TodoRowProps) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editingTitle, setEditingTitle] = useState(todo.title);
  const [editingDescription, setEditingDescription] = useState(
    todo.description ?? "",
  );
  const [editingDeadline, setEditingDeadline] = useState(
    toDateTimeLocal(todo.deadlineAt),
  );
  const [selectedStatus, setSelectedStatus] = useState<TodoStatus>(todo.status);

  const updateStatusMutation = useMutation({
    mutationFn: (status: TodoStatus) => updateTodoStatus(todo.id, status),
    onSuccess: (_, status) => {
      setSelectedStatus(status);
      queryClient.invalidateQueries({ queryKey: todoQuery.getTodos.queryKey });
      message.success("Cập nhật trạng thái công việc thành công");
    },
    onError: () => {
      setSelectedStatus(todo.status);
    },
  });

  const updateTodoMutation = useMutation({
    mutationFn: () =>
      updateTodo(todo.id, {
        title: editingTitle.trim(),
        description: editingDescription.trim()
          ? editingDescription.trim()
          : null,
        status: selectedStatus,
        priority: todo.priority,
        deadlineAt: editingDeadline || null,
      }),
    onSuccess: () => {
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: todoQuery.getTodos.queryKey });
      message.success("Cập nhật công việc thành công");
    },
    onError: () => {
      message.error("Cập nhật công việc thất bại");
    },
  });

  const deleteTodoMutation = useMutation({
    mutationFn: () => deleteTodo(todo.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todoQuery.getTodos.queryKey });
      message.success("Xóa công việc thành công");
    },
    onError: () => {
      message.error("Xóa công việc thất bại");
    },
  });

  const formattedDeadline = useMemo(
    () => formatDeadline(todo.deadlineAt),
    [todo.deadlineAt],
  );

  const isOverdue = useMemo(() => {
    if (!todo.deadlineAt) {
      return false;
    }

    const deadlineDate = new Date(todo.deadlineAt);
    if (Number.isNaN(deadlineDate.getTime())) {
      return false;
    }

    return deadlineDate.getTime() < Date.now() && selectedStatus !== "DONE";
  }, [todo.deadlineAt, selectedStatus]);

  const handleStartEdit = () => {
    setEditingTitle(todo.title);
    setEditingDescription(todo.description ?? "");
    setEditingDeadline(toDateTimeLocal(todo.deadlineAt));
    setIsEditing(true);
  };

  const handleStatusChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextStatus = event.target.value as TodoStatus;
    setSelectedStatus(nextStatus);
    updateStatusMutation.mutate(nextStatus);
  };

  const handleCancelEdit = () => {
    setEditingTitle(todo.title);
    setEditingDescription(todo.description ?? "");
    setEditingDeadline(toDateTimeLocal(todo.deadlineAt));
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    if (!editingTitle.trim()) {
      message.error("Tên công việc không được để trống");
      return;
    }

    updateTodoMutation.mutate();
  };

  const handleDeleteTodo = () => {
    const shouldDelete = window.confirm(
      `Bạn có chắc muốn xóa công việc \"${todo.title}\" không?`,
    );
    if (!shouldDelete) {
      return;
    }

    deleteTodoMutation.mutate();
  };

  return (
    <div>
      <ul className="list-group list-group-horizontal rounded-0 bg-transparent">
        <li className="list-group-item d-flex align-items-center ps-0 pe-3 py-1 rounded-0 border-0 bg-transparent">
          <div className="form-check">
            <input
              className="form-check-input me-0"
              type="checkbox"
              value=""
              id={`flexCheckChecked${todo.id}`}
              aria-label="..."
              checked={selectedStatus === "DONE"}
              readOnly
            />
          </div>
        </li>
        <li className="list-group-item px-3 py-1 d-flex align-items-center flex-grow-1 border-0 bg-transparent">
          {isEditing ? (
            <input
              type="text"
              className="form-control"
              value={editingTitle}
              onChange={(event) => setEditingTitle(event.target.value)}
            />
          ) : (
            <p className="lead fw-normal mb-0">{todo.title}</p>
          )}
        </li>

        {formattedDeadline && (
          <li className="list-group-item px-3 py-1 d-flex align-items-center border-0 bg-transparent">
            <div className="py-2 px-3 me-2 border border-warning rounded-3 d-flex align-items-center gap-2 bg-body-tertiary">
              <p className="small mb-0">
                <i className="fas fa-hourglass-half me-2 text-warning"></i>
                {formattedDeadline}
              </p>
              {isOverdue && <span className="badge bg-danger">Quá hạn</span>}
            </div>
          </li>
        )}

        <li className="list-group-item px-3 py-1 d-flex align-items-center border-0 bg-transparent">
          <select
            className="form-select form-select-sm"
            value={selectedStatus}
            onChange={handleStatusChange}
            disabled={updateStatusMutation.isPending}
            aria-label="Cập nhật trạng thái công việc"
          >
            <option value="TODO">TODO</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="DONE">DONE</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </li>

        <li className="list-group-item ps-3 pe-0 py-1 rounded-0 border-0 bg-transparent">
          <div className="d-flex flex-row justify-content-end mb-1">
            <button
              type="button"
              className="border-0 bg-transparent"
              onClick={handleStartEdit}
              title="Edit todo"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="currentColor"
                className="bi bi-pencil-fill text-info"
                viewBox="0 0 16 16"
              >
                <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.5.5 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11z" />
              </svg>
            </button>
            <button
              type="button"
              className="border-0 bg-transparent"
              title="Delete todo"
              onClick={handleDeleteTodo}
              disabled={deleteTodoMutation.isPending}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="currentColor"
                className="bi bi-trash-fill text-danger"
                viewBox="0 0 16 16"
              >
                <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0" />
              </svg>
            </button>
          </div>
          <div className="text-end text-muted">
            <p className="small mb-0">
              <i className="fas fa-info-circle me-2"></i>
              {new Date(todo.createdAt).toLocaleDateString("vi-VN")}
            </p>
          </div>
        </li>
      </ul>

      {isEditing && (
        <div className="ms-5 me-3 mb-3 border rounded-3 bg-white p-3">
          <div className="row g-3">
            <div className="col-md-8">
              <label
                htmlFor={`todo-description-${todo.id}`}
                className="form-label small text-muted"
              >
                Description
              </label>
              <textarea
                id={`todo-description-${todo.id}`}
                className="form-control"
                rows={3}
                value={editingDescription}
                onChange={(event) => setEditingDescription(event.target.value)}
                placeholder="Nhap mo ta cong viec"
              />
            </div>
            <div className="col-md-4">
              <label
                htmlFor={`todo-deadline-${todo.id}`}
                className="form-label small text-muted"
              >
                Deadline moi
              </label>
              <input
                id={`todo-deadline-${todo.id}`}
                type="datetime-local"
                className="form-control"
                value={editingDeadline}
                onChange={(event) => setEditingDeadline(event.target.value)}
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={handleCancelEdit}
                disabled={updateTodoMutation.isPending}
              >
                Huy
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSaveEdit}
                disabled={updateTodoMutation.isPending}
              >
                {updateTodoMutation.isPending ? "Dang luu..." : "Luu"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TodoRow;
