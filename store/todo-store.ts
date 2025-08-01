import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Todo {
  id: string;
  title: string;
  description?: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate?: Date;
  createdAt: Date;
  userId: string;
}

interface TodoState {
  todos: Todo[];
  setTodos: (todos: Todo[]) => void;
  addTodo: (todo: Todo) => void;
  updateTodoStatus: (id: string, status: Todo["status"]) => void;
  updateTodo: (id: string, updates: Partial<Todo>) => void;
  deleteTodo: (id: string) => void;
  initializeTodos: (todos: Todo[]) => void;
}

export const useTodoStore = create<TodoState>()(
  persist(
    (set) => ({
      todos: [],

      setTodos: (todos) => set({ todos }),

      addTodo: (todo) =>
        set((state) => ({
          todos: [todo, ...state.todos],
        })),

      updateTodoStatus: (id, status) =>
        set((state) => ({
          todos: state.todos.map((todo) =>
            todo.id === id ? { ...todo, status } : todo,
          ),
        })),

      updateTodo: (id, updates) =>
        set((state) => ({
          todos: state.todos.map((todo) =>
            todo.id === id ? { ...todo, ...updates } : todo,
          ),
        })),

      deleteTodo: (id) =>
        set((state) => ({
          todos: state.todos.filter((todo) => todo.id !== id),
        })),

      // Always sync with server data - remove the initialization guard
      initializeTodos: (serverTodos) => {
        set({
          todos: serverTodos,
        });
      },
    }),
    {
      name: "todo-store",
      partialize: (state) => ({
        todos: state.todos,
      }),
    },
  ),
);
