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
  initialized: boolean;
  setTodos: (todos: Todo[]) => void;
  addTodo: (todo: Todo) => void;
  updateTodoStatus: (id: string, status: Todo["status"]) => void;
  updateTodo: (id: string, updates: Partial<Todo>) => void;
  deleteTodo: (id: string) => void;
  initializeTodos: (todos: Todo[]) => void;
}

export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      todos: [],
      initialized: false,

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

      // Initialize todos only once when the component mounts
      initializeTodos: (serverTodos) => {
        const { initialized } = get();
        if (!initialized) {
          set({
            todos: serverTodos,
            initialized: true,
          });
        }
      },
    }),
    {
      name: "todo-store",
      partialize: (state) => ({
        todos: state.todos,
        initialized: state.initialized,
      }),
    },
  ),
);
