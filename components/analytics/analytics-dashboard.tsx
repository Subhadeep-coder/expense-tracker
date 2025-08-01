"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";

interface AnalyticsDashboardProps {
  expenses: any[];
}

const COLORS = ["#374151", "#6b7280", "#9ca3af", "#d1d5db", "#f3f4f6"];

const REGION_CURRENCY_MAP: Record<string, string> = {
  IN: "INR",
  US: "USD",
  DE: "EUR",
  FR: "EUR",
  ES: "EUR",
  GB: "GBP",
  JP: "JPY",
  CN: "CNY",
  CA: "CAD",
  AU: "AUD",
};

export function AnalyticsDashboard({ expenses }: AnalyticsDashboardProps) {
  const [currency, setCurrency] = useState<string>("USD");

  useEffect(() => {
    const locale = "en-IN";
    const region = "IN";
    console.log(locale, region);
    setCurrency(REGION_CURRENCY_MAP[region.toUpperCase()] || "USD");
  }, []);

  const formatter = useMemo(
    () =>
      new Intl.NumberFormat(navigator.language, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
      }),
    [currency],
  );

  const formatCurrency = useCallback(
    (value: number) => formatter.format(value),
    [formatter],
  );

  const monthlyData = useMemo(() => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = subMonths(new Date(), i);
      const monthStart = startOfMonth(date);
      const monthEnd = endOfMonth(date);

      const monthExpenses = expenses.filter((expense) => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= monthStart && expenseDate <= monthEnd;
      });

      const totalExpenses = monthExpenses
        .filter((e) => e.type === "EXPENSE")
        .reduce((sum, e) => sum + e.amount, 0);

      const totalIncome = monthExpenses
        .filter((e) => e.type === "INCOME")
        .reduce((sum, e) => sum + e.amount, 0);

      return {
        month: format(date, "MMM yyyy"),
        expenses: totalExpenses,
        income: totalIncome,
        net: totalIncome - totalExpenses,
      };
    }).reverse();

    return last6Months;
  }, [expenses]);

  const categoryData = useMemo(() => {
    const categoryTotals = expenses
      .filter((e) => e.type === "EXPENSE")
      .reduce(
        (acc, expense) => {
          acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
          return acc;
        },
        {} as Record<string, number>,
      );

    return Object.entries(categoryTotals)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [expenses]);

  const totalExpenses = expenses
    .filter((e) => e.type === "EXPENSE")
    .reduce((sum, e) => sum + e.amount, 0);

  const totalIncome = expenses
    .filter((e) => e.type === "INCOME")
    .reduce((sum, e) => sum + e.amount, 0);

  const avgMonthlyExpenses =
    monthlyData.length > 0
      ? monthlyData.reduce((sum, month) => sum + month.expenses, 0) /
        monthlyData.length
      : 0;

  const chartConfig = {
    expenses: {
      label: "Expenses",
      color: "#374151",
    },
    income: {
      label: "Income",
      color: "#10b981",
    },
    net: {
      label: "Net",
      color: "#3b82f6",
    },
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {formatter.format(totalExpenses)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Income
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatter.format(totalIncome)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Net Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${totalIncome - totalExpenses >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              {formatter.format(totalIncome - totalExpenses)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Avg Monthly Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {formatter.format(avgMonthlyExpenses)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">
              Monthly Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyData.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No data available
              </p>
            ) : (
              <ChartContainer config={chartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyData}>
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(value) => formatter.format(value)}
                      tick={{ fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent formatter={formatCurrency} />
                      }
                    />
                    <Line
                      type="monotone"
                      dataKey="expenses"
                      stroke="#374151"
                      strokeWidth={2}
                      dot={{ fill: "#374151", strokeWidth: 2 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="income"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={{ fill: "#10b981", strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">
              Expenses by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No expense data available
              </p>
            ) : (
              <div className="h-[300px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="amount"
                      label={({ category, percent }) =>
                        `${category} ${((percent || 0) * 100).toFixed(0)}%`
                      }
                    >
                      {categoryData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <ChartTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white p-2 border rounded shadow">
                              <p className="font-medium">{data.category}</p>
                              <p className="text-sm">
                                {formatter.format(data.amount)}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Spending Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            Spending Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Top Categories</h4>
              <div className="space-y-2">
                {categoryData.slice(0, 3).map((category, index) => (
                  <div
                    key={category.category}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index] }}
                      ></div>
                      <span className="text-sm text-gray-600">
                        {category.category}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {formatter.format(category.amount as any)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-3">
                Monthly Summary
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Highest Expense Month:</span>
                  <span className="font-medium text-gray-900">
                    {monthlyData.length > 0
                      ? monthlyData.reduce((max, month) =>
                          month.expenses > max.expenses ? month : max,
                        ).month
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Best Savings Month:</span>
                  <span className="font-medium text-gray-900">
                    {monthlyData.length > 0
                      ? monthlyData.reduce((max, month) =>
                          month.net > max.net ? month : max,
                        ).month
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Transactions:</span>
                  <span className="font-medium text-gray-900">
                    {expenses.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
