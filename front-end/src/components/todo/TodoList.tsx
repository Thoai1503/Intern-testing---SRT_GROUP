import type { Todo } from "../../service/todo";
import TodoRow from "./TodoRow";

interface TodoListProps {
  todos: Todo[];
}

function TodoList({ todos }: TodoListProps) {
  if (!todos.length) {
    return (
      <div className="text-center text-muted py-4">Chua co cong viec nao.</div>
    );
  }

  return (
    <div>
      {todos.map((todo) => (
        <TodoRow key={todo.id} todo={todo} />
      ))}
    </div>
  );
}

export default TodoList;
