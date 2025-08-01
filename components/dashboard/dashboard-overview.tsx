"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTodoStore } from "@/store/todo-store";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  CheckSquare,
  Clock,
  Play,
  Check,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

interface Todo {
  id: string;
  title: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  createdAt: Date;
  userId: string;
}

interface Expense {
  id: string;
  title: string;
  amount: number;
  type: "INCOME" | "EXPENSE";
  category: string;
  date: Date;
  userId: string;
}

interface DashboardOverviewProps {
  totalExpenses: number;
  totalIncome: number;
  todoCount: number;
  todos: Todo[];
  allExpenses?: Expense[]; // Add this to calculate from raw data if needed
}

export function DashboardOverview({
  totalExpenses,
  totalIncome,
  todoCount,
  todos,
  allExpenses = [],
}: DashboardOverviewProps) {
  const { todos: initialTodo } = useTodoStore();

  // Calculate current month totals from allExpenses if provided and totalExpenses is 0
  let finalTotalExpenses = totalExpenses;
  let finalTotalIncome = totalIncome;

  if (allExpenses.length > 0 && totalExpenses === 0 && totalIncome === 0) {
    const currentDate = new Date();
    const currentMonthStart = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1,
    );

    const currentMonthExpenses = allExpenses.filter((expense) => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= currentMonthStart && expenseDate <= currentDate;
    });

    finalTotalExpenses = currentMonthExpenses
      .filter((expense) => expense.type === "EXPENSE")
      .reduce((sum, expense) => sum + expense.amount, 0);

    finalTotalIncome = currentMonthExpenses
      .filter((expense) => expense.type === "INCOME")
      .reduce((sum, expense) => sum + expense.amount, 0);
  }

  const balance = finalTotalIncome - finalTotalExpenses;
  const finalTodo = initialTodo || todos;

  // Calculate todo statistics
  const todoStats = finalTodo.reduce(
    (acc, todo) => {
      acc[todo.status] = (acc[todo.status] || 0) + 1;
      return acc;
    },
    { TODO: 0, IN_PROGRESS: 0, DONE: 0 } as Record<string, number>,
  );

  // Prepare data for pie chart
  const chartData = [
    {
      name: "To Do",
      value: todoStats.TODO,
      color: "#ef4444",
      icon: Clock,
    },
    {
      name: "In Progress",
      value: todoStats.IN_PROGRESS,
      color: "#f59e0b",
      icon: Play,
    },
    {
      name: "Done",
      value: todoStats.DONE,
      color: "#10b981",
      icon: Check,
    },
  ].filter((item) => item.value > 0); // Only show categories with data

  // Custom tooltip for the pie chart
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white p-2 border rounded shadow-lg">
          <p className="text-sm font-medium">{data.name}</p>
          <p className="text-sm text-gray-600">
            Count: <span className="font-semibold">{data.value}</span>
          </p>
          <p className="text-sm text-gray-600">
            Percentage:{" "}
            <span className="font-semibold">
              {((data.value / finalTodo.length) * 100).toFixed(1)}%
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Income Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Total Income
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">
            ${finalTotalIncome.toFixed(2)}
          </div>
          <p className="text-xs text-gray-500 mt-1">This month</p>
        </CardContent>
      </Card>

      {/* Total Expenses Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Total Expenses
          </CardTitle>
          <TrendingDown className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">
            ${finalTotalExpenses.toFixed(2)}
          </div>
          <p className="text-xs text-gray-500 mt-1">This month</p>
        </CardContent>
      </Card>

      {/* Balance Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Balance
          </CardTitle>
          <Wallet className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${
              balance >= 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            ${balance.toFixed(2)}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {balance >= 0 ? "Surplus" : "Deficit"}
          </p>
        </CardContent>
      </Card>

      {/* Todo Analytics Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Task Progress
          </CardTitle>
          <CheckSquare className="h-4 w-4 text-purple-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900 mb-2">
            {todoCount}
          </div>
          {finalTodo.length > 0 ? (
            <div className="h-32 -mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={20}
                    outerRadius={45}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-gray-500 mt-1">No tasks yet</p>
          )}

          {/* Task breakdown */}
          {finalTodo.length > 0 && (
            <div className="flex justify-between text-xs mt-2">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span>{todoStats.TODO}</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span>{todoStats.IN_PROGRESS}</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>{todoStats.DONE}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
