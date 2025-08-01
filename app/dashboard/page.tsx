import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { RecentExpenses } from "@/components/dashboard/recent-expenses";
import { ExpenseChart } from "@/components/dashboard/expense-chart";
import { AIInsightsButton } from "@/components/dashboard/ai-insights";
import { AIInsightsCard } from "@/components/dashboard/ai-insights-card";

export default async function Dashboard() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const allExpenses = await prisma.expense.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
  });

  const recentExpenses = await prisma.expense.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
    take: 10,
  });

  const todos = await prisma.todo.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  // Get current month's start date
  const currentDate = new Date();
  const currentMonthStart = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1,
  );

  const totalExpensesResult = await prisma.expense.aggregate({
    where: {
      userId: session.user.id,
      type: "EXPENSE",
      date: {
        gte: currentMonthStart,
        lte: currentDate,
      },
    },
    _sum: { amount: true },
  });

  const totalIncomeResult = await prisma.expense.aggregate({
    where: {
      userId: session.user.id,
      type: "INCOME",
      date: {
        gte: currentMonthStart,
        lte: currentDate,
      },
    },
    _sum: { amount: true },
  });

  const totalExpenses = totalExpensesResult._sum.amount || 0;
  const totalIncome = totalIncomeResult._sum.amount || 0;
  console.log("totalExpenses: ", totalExpenses);
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back, {session.user.name}
          </p>
        </div>
        <AIInsightsButton expenses={allExpenses} />
      </div>

      <div className="mb-8">
        <DashboardOverview
          totalExpenses={totalExpenses}
          totalIncome={totalIncome}
          todoCount={todos.length}
          todos={todos}
          allExpenses={allExpenses}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <ExpenseChart expenses={recentExpenses} />
        <RecentExpenses expenses={recentExpenses} />
      </div>

      <AIInsightsCard />
    </div>
  );
}
