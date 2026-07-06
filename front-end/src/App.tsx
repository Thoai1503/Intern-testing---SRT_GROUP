import "./App.css";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import todoQuery from "./query/todo";
import { createTodo, getTodos } from "./service/todo";
import type { TodoDeadlineFilter, TodoStatus } from "./service/todo";
import { message } from "antd";
import TodoList from "./components/todo/TodoList";
import AppNavbar from "./components/layout/AppNavbar";
import AppFooter from "./components/layout/AppFooter";
// import dayjs, { Dayjs } from "dayjs";

function App() {
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 4;
  const [selectedStatus, setSelectedStatus] = useState<TodoStatus | "ALL">(
    "ALL",
  );
  const [selectedDeadlineFilter, setSelectedDeadlineFilter] = useState<
    TodoDeadlineFilter | "ALL"
  >("ALL");

  const { data } = useQuery({
    queryKey: [
      "todos",
      currentPage,
      pageSize,
      selectedStatus,
      selectedDeadlineFilter,
    ],
    queryFn: () =>
      getTodos(currentPage, pageSize, {
        status: selectedStatus === "ALL" ? undefined : selectedStatus,
        deadlineFilter:
          selectedDeadlineFilter === "ALL" ? undefined : selectedDeadlineFilter,
      }),
  });
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [newTodoDeadline, setNewTodoDeadline] = useState("");

  useEffect(() => {
    setCurrentPage(0);
  }, [selectedStatus, selectedDeadlineFilter]);

  const createTodoMutation = useMutation({
    mutationFn: createTodo,
    onSuccess: () => {
      setNewTodoTitle("");
      setNewTodoDeadline("");
      setCurrentPage(0);
      queryClient.invalidateQueries({ queryKey: todoQuery.getTodos.queryKey });
    },
    onError: (error: any) => {
      console.error("Error creating todo:", error);
      message.error(
        error?.response?.data?.message || "Đã xảy ra lỗi khi tạo công việc",
      );
    },
  });

  const handleAddTodo = () => {
    const title = newTodoTitle.trim();
    if (!title) {
      message.error("Tên công việc không được để trống");
      return;
    }

    createTodoMutation.mutate({
      title,
      description: null,
      status: "TODO",
      priority: 2,
      deadlineAt: newTodoDeadline || null,
    });
  };

  const handleAddTodoWithEnter = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Enter") {
      handleAddTodo();
    }
  };

  // const [value, setValue] = useState<Dayjs | null>(dayjs("2022-04-17T15:30"));
  console.log("Todos:", data);

  const totalPages = data?.totalPages ?? 0;
  const canGoPrev = currentPage > 0;
  const canGoNext = totalPages > 0 && currentPage < totalPages - 1;

  const visiblePages =
    totalPages <= 7
      ? Array.from({ length: totalPages }, (_, index) => index)
      : [
          ...Array.from(
            { length: Math.min(5, totalPages) },
            (_, index) => index,
          ),
          ...(currentPage > 4 && currentPage < totalPages - 3
            ? [currentPage - 1, currentPage, currentPage + 1]
            : []),
          ...Array.from({ length: 2 }, (_, index) => totalPages - 2 + index),
        ].filter(
          (value, index, self) => value >= 0 && self.indexOf(value) === index,
        );

  return (
    <>
      <div className="app-shell">
        <AppNavbar />

        <main className="flex-grow-1">
          <div className="container">
            <section className="py-4">
              <div className="container py-5 h-100">
                <div className="row d-flex justify-content-center align-items-center h-100">
                  <div className="col">
                    <div
                      className="card"
                      id="list1"
                      style={{
                        borderRadius: ".75rem",
                        backgroundColor: "#eff1f2",
                      }}
                    >
                      <div className="card-body py-4 px-4 px-md-5">
                        <p className="h1 text-center mt-3 mb-4 pb-3 text-primary">
                          <i className="fas fa-check-square me-1"></i>
                          <u>Danh sách công việc</u>
                        </p>

                        <div className="pb-2">
                          <div className="card">
                            <div className="card-body">
                              <div className="d-flex flex-row align-items-center">
                                <input
                                  type="text"
                                  className="form-control form-control-lg"
                                  id="exampleFormControlInput1"
                                  placeholder="Add new..."
                                  value={newTodoTitle}
                                  onChange={(event) => {
                                    console.log(
                                      "New todo title:",
                                      event.target.value,
                                    );
                                    setNewTodoTitle(event.target.value);
                                  }}
                                  onKeyDown={handleAddTodoWithEnter}
                                />
                                <label
                                  htmlFor="todoDeadlineInput"
                                  className="small text-muted ms-3 me-2 mb-0"
                                >
                                  Thêm deadline (nếu cần)
                                </label>
                                <input
                                  type="datetime-local"
                                  className="form-control form-control-sm w-auto me-3"
                                  style={{ minWidth: "220px" }}
                                  id="todoDeadlineInput"
                                  aria-label="Set due date"
                                  value={newTodoDeadline}
                                  onChange={(event) => {
                                    console.log(
                                      "New todo deadline:",
                                      event.target.value,
                                    );
                                    setNewTodoDeadline(event.target.value);
                                  }}
                                />

                                <div>
                                  <button
                                    type="button"
                                    data-mdb-button-init
                                    data-mdb-ripple-init
                                    className="btn btn-primary"
                                    onClick={handleAddTodo}
                                    disabled={createTodoMutation.isPending}
                                  >
                                    {createTodoMutation.isPending
                                      ? "Adding..."
                                      : "Add"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <hr className="my-4" />

                        <div className="d-flex justify-content-end align-items-center mb-4 pt-2 pb-3">
                          <p className="small mb-0 me-2 text-muted">Filter</p>
                          <select
                            className="form-select form-select-sm w-auto"
                            value={selectedStatus}
                            onChange={(event) =>
                              setSelectedStatus(
                                event.target.value as TodoStatus | "ALL",
                              )
                            }
                          >
                            <option value="ALL">Tất cả trạng thái</option>
                            <option value="TODO">Chưa làm</option>
                            <option value="IN_PROGRESS">Đang làm</option>
                            <option value="DONE">Hoàn thành</option>
                            <option value="CANCELLED">Hủy</option>
                          </select>
                          <p className="small mb-0 ms-4 me-2 text-muted">
                            Deadline
                          </p>
                          <select
                            className="form-select form-select-sm w-auto"
                            value={selectedDeadlineFilter}
                            onChange={(event) =>
                              setSelectedDeadlineFilter(
                                event.target.value as
                                  | TodoDeadlineFilter
                                  | "ALL",
                              )
                            }
                          >
                            <option value="ALL">Tất cả deadline</option>
                            <option value="ACTIVE">Còn hạn</option>
                            <option value="EXPIRED">Hết hạn</option>
                          </select>
                          <a
                            href="#!"
                            style={{ color: "#23af89" }}
                            data-mdb-tooltip-init
                            title="Ascending"
                          >
                            <i className="fas fa-sort-amount-down-alt ms-2"></i>
                          </a>
                        </div>

                        <TodoList todos={data?.content ?? []} />

                        <div className="d-flex justify-content-center align-items-center gap-2 mt-4 flex-wrap">
                          <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => setCurrentPage((prev) => prev - 1)}
                            disabled={!canGoPrev}
                          >
                            Truoc
                          </button>

                          {visiblePages.map((page) => (
                            <button
                              key={page}
                              type="button"
                              className={`btn btn-sm ${
                                page === currentPage
                                  ? "btn-primary"
                                  : "btn-outline-primary"
                              }`}
                              onClick={() => setCurrentPage(page)}
                            >
                              {page + 1}
                            </button>
                          ))}

                          <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                            disabled={!canGoNext}
                          >
                            Sau
                          </button>

                          <span className="small text-muted ms-2">
                            Trang {totalPages === 0 ? 0 : currentPage + 1}/
                            {totalPages}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>

        <AppFooter />
      </div>
    </>
  );
}

export default App;
