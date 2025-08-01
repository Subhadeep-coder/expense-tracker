"use client";

import { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Edit, Trash2 } from "lucide-react";
import { AddTodoForm } from "./add-todo-form";
import { format } from "date-fns";
import { useTodoStore } from "@/store/todo-store";

interface KanbanBoardProps {
  todos: any[];
}

const columns = {
  TODO: { title: "To Do", color: "bg-gray-100" },
  IN_PROGRESS: { title: "In Progress", color: "bg-blue-100" },
  DONE: { title: "Done", color: "bg-green-100" },
};

export function KanbanBoard({ todos: initialTodos }: KanbanBoardProps) {
  const {
    todos,
    updateTodoStatus,
    addTodo,
    initializeTodos,
    deleteTodo,
    updateTodo,
  } = useTodoStore();

  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editTodo, setEditTodo] = useState<any>(null);
  const [editLoading, setEditLoading] = useState(false);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [todoToDelete, setTodoToDelete] = useState<any>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Initialize the store with server data only once
  useEffect(() => {
    initializeTodos(initialTodos);
  }, [initialTodos, initializeTodos]);

  const handleDragEnd = async (result: any) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId === destination.droppableId) return;

    const newStatus = destination.droppableId as
      | "TODO"
      | "IN_PROGRESS"
      | "DONE";
    const oldStatus = source.droppableId as "TODO" | "IN_PROGRESS" | "DONE";

    // Update local state immediately
    updateTodoStatus(draggableId, newStatus);

    // Update in database
    try {
      const response = await fetch(`/api/todos/${draggableId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Failed to update todo");
      }
    } catch (error) {
      console.error("Error updating todo:", error);
      // Revert on error
      updateTodoStatus(draggableId, oldStatus);
    }
  };

  const handleEditClick = (todo: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditTodo(todo);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (todo: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setTodoToDelete(todo);
    setDeleteModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEditLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      priority: formData.get("priority") as string,
      dueDate: formData.get("dueDate") as string,
    };

    try {
      const response = await fetch(`/api/todos/${editTodo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const updatedTodo = await response.json();
        updateTodo(editTodo.id, updatedTodo);
        setEditModalOpen(false);
        setEditTodo(null);
      }
    } catch (error) {
      console.error("Error updating todo:", error);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);

    try {
      const response = await fetch(`/api/todos/${todoToDelete.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        deleteTodo(todoToDelete.id);
        setDeleteModalOpen(false);
        setTodoToDelete(null);
      }
    } catch (error) {
      console.error("Error deleting todo:", error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const todosByStatus = todos.reduce(
    (acc, todo) => {
      acc[todo.status] = acc[todo.status] || [];
      acc[todo.status].push(todo);
      return acc;
    },
    {} as Record<string, any[]>,
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <AddTodoForm onTodoAdded={(newTodo) => addTodo(newTodo)} />
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(columns).map(([status, column]) => (
            <div key={status}>
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${column.color}`}></div>
                {column.title}
                <Badge variant="secondary" className="ml-auto">
                  {todosByStatus[status]?.length || 0}
                </Badge>
              </h3>

              <Droppable droppableId={status}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`min-h-[200px] p-2 rounded-lg transition-colors ${
                      snapshot.isDraggingOver ? "bg-gray-100" : "bg-transparent"
                    }`}
                  >
                    <div className="space-y-3">
                      {(todosByStatus[status] || []).map(
                        (todo, index: number) => (
                          <Draggable
                            key={todo.id}
                            draggableId={todo.id}
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <Card
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`cursor-move transition-shadow ${
                                  snapshot.isDragging
                                    ? "shadow-lg"
                                    : "shadow-sm"
                                }`}
                              >
                                <CardContent className="p-4">
                                  <div className="flex items-start justify-between mb-2">
                                    <h4 className="font-medium text-gray-900 flex-1">
                                      {todo.title}
                                    </h4>
                                    <div className="flex gap-1 ml-2">
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-6 w-6 p-0 hover:bg-blue-100"
                                        onClick={(e) =>
                                          handleEditClick(todo, e)
                                        }
                                      >
                                        <Edit className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-6 w-6 p-0 hover:bg-red-100"
                                        onClick={(e) =>
                                          handleDeleteClick(todo, e)
                                        }
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                  {todo.description && (
                                    <p className="text-sm text-gray-600 mb-3">
                                      {todo.description}
                                    </p>
                                  )}
                                  <div className="flex items-center justify-between">
                                    <Badge
                                      variant={
                                        todo.priority === "HIGH"
                                          ? "destructive"
                                          : todo.priority === "MEDIUM"
                                            ? "default"
                                            : "secondary"
                                      }
                                      className="text-xs"
                                    >
                                      {todo.priority}
                                    </Badge>
                                    {todo.dueDate && (
                                      <span className="text-xs text-gray-500">
                                        Due:{" "}
                                        {format(
                                          new Date(todo.dueDate),
                                          "MMM dd",
                                        )}
                                      </span>
                                    )}
                                  </div>
                                </CardContent>
                              </Card>
                            )}
                          </Draggable>
                        ),
                      )}
                    </div>
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      {/* Edit Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Todo</DialogTitle>
          </DialogHeader>
          {editTodo && (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  name="title"
                  defaultValue={editTodo.title}
                  required
                />
              </div>

              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  name="description"
                  defaultValue={editTodo.description || ""}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-priority">Priority</Label>
                  <Select name="priority" defaultValue={editTodo.priority}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-dueDate">Due Date</Label>
                  <Input
                    id="edit-dueDate"
                    name="dueDate"
                    type="date"
                    defaultValue={
                      editTodo.dueDate
                        ? new Date(editTodo.dueDate).toISOString().split("T")[0]
                        : ""
                    }
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setEditModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gray-900 hover:bg-gray-800"
                  disabled={editLoading}
                >
                  {editLoading ? "Updating..." : "Update Todo"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <AlertDialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Todo</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{todoToDelete?.title}"? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleteLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteLoading ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
