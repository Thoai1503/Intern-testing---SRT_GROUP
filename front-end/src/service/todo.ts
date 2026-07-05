import { Request } from "../api/http";

export interface ResponseData {
  content: Todo[];
  size: number;
  totalElements: number;
  totalPages: number;
}
export interface Todo {
  id: number;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  priority: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  deadlineAt: string | null;
}

export type TodoStatus = "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";
export type TodoDeadlineFilter = "ACTIVE" | "EXPIRED";

export interface CreateTodoPayload {
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  priority: number;
  deadlineAt: string | null;
}

export interface UpdateTodoPayload {
  title: string;
  description: string | null;
  status: TodoStatus;
  priority: number;
  deadlineAt: string | null;
}

export interface TodoFilterParams {
  status?: TodoStatus;
  deadlineFilter?: TodoDeadlineFilter;
}

export const getTodos = async (
  page = 0,
  size = 10,
  filters?: TodoFilterParams,
): Promise<ResponseData> => {
  return await Request.get("/api/todos", {
    params: {
      page,
      size,
      ...(filters?.status ? { status: filters.status } : {}),
      ...(filters?.deadlineFilter
        ? { deadlineFilter: filters.deadlineFilter }
        : {}),
    },
  })
    .then((response) => {
      console.log("Fetched todos:", response);
      return response.data;
    })
    .catch((error) => {
      console.error("Error fetching todos:", error);
      return {
        content: [],
        size: 0,
        totalElements: 0,
        totalPages: 0,
      };
    });
};

export const createTodo = async (payload: CreateTodoPayload): Promise<Todo> => {
  return await Request.post("/api/todos", payload).then(
    (response) => response.data,
  );
};

export const updateTodoStatus = async (
  todoId: number,
  status: TodoStatus,
): Promise<Todo> => {
  return await Request.patch(`/api/todos/${todoId}/status`, { status }).then(
    (response) => response.data,
  );
};

export const updateTodo = async (
  todoId: number,
  payload: UpdateTodoPayload,
): Promise<Todo> => {
  return await Request.put(`/api/todos/${todoId}`, payload).then(
    (response) => response.data,
  );
};

export const deleteTodo = async (todoId: number): Promise<void> => {
  await Request.delete(`/api/todos/${todoId}`);
};
