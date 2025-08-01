"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Calendar, Circle } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
} from "date-fns";
import { useRouter } from "next/navigation";

interface CalendarViewProps {
  todos: any[];
}

export function CalendarView({ todos }: CalendarViewProps) {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getInProgressTodosForDay = (day: Date) => {
    const dayTodos = todos.filter(
      (todo) =>
        todo.dueDate &&
        isSameDay(new Date(todo.dueDate), day) &&
        !todo.completed &&
        !todo.done &&
        todo.status !== "completed" &&
        todo.status !== "done",
    );
    return dayTodos;
  };

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardHeader className="border-b border-gray-100 bg-gray-50/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-gray-600" />
            <CardTitle className="text-xl font-semibold text-gray-900">
              {format(currentDate, "MMMM yyyy")}
            </CardTitle>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateMonth("prev")}
              className="h-8 w-8 p-0 hover:bg-gray-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentDate(new Date())}
              className="h-8 px-3 text-sm font-medium hover:bg-gray-100"
            >
              Today
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateMonth("next")}
              className="h-8 w-8 p-0 hover:bg-gray-100"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="grid grid-cols-7">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="p-3 text-center text-sm font-medium text-gray-500 bg-gray-50/30 border-b border-gray-100"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {days.map((day) => {
            const inProgressTodos = getInProgressTodosForDay(day);
            const isToday = isSameDay(day, new Date());
            const isCurrentMonth = isSameMonth(day, currentDate);
            const hasTodos = inProgressTodos.length > 0;

            return (
              <div
                key={day.toISOString()}
                className={`min-h-[100px] p-3 border-r border-b border-gray-100 last:border-r-0 transition-colors ${
                  !isCurrentMonth
                    ? "bg-gray-50/20 text-gray-400"
                    : "bg-white hover:bg-gray-50/50"
                } ${isToday ? "bg-gray-900 text-white hover:bg-gray-800" : ""}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-sm font-medium ${
                      isCurrentMonth && !isToday
                        ? "text-gray-900"
                        : isToday
                          ? "text-white"
                          : "text-gray-400"
                    }`}
                  >
                    {format(day, "d")}
                  </span>
                  {hasTodos && (
                    <Circle
                      className={`h-2 w-2 fill-current ${
                        isToday ? "text-white" : "text-gray-400"
                      }`}
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  {inProgressTodos.slice(0, 2).map((todo) => (
                    <Badge
                      key={todo.id}
                      variant="secondary"
                      className={`w-full justify-start text-xs p-1.5 cursor-pointer font-normal truncate ${
                        isToday
                          ? "bg-white/10 text-white border-white/20 hover:bg-white/20"
                          : "bg-gray-100 text-gray-700 border-0 hover:bg-gray-200"
                      }`}
                      title={todo.title}
                      onClick={() => router.push("/todos")}
                    >
                      {todo.title}
                    </Badge>
                  ))}

                  {inProgressTodos.length > 2 && (
                    <div
                      className={`text-xs text-center py-1 ${
                        isToday ? "text-white/70" : "text-gray-500"
                      }`}
                    >
                      +{inProgressTodos.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
