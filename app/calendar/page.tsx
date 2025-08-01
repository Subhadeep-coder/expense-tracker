import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CalendarView } from "@/components/calendar/calendar-view";

export default async function CalendarPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const [expenses, todos] = await Promise.all([
    prisma.expense.findMany({
      where: { userId: session.user.id },
      orderBy: { date: "desc" },
    }),
    prisma.todo.findMany({
      where: {
        userId: session.user.id,
        dueDate: { not: null },
      },
      orderBy: { dueDate: "asc" },
    }),
  ]);

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Calendar</h1>
        <p className="text-slate-600 mt-2">
          View your expenses and todos in calendar format
        </p>
      </div>
      <CalendarView expenses={expenses} todos={todos} />
    </div>
  );
}
