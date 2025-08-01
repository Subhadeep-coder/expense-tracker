import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ExpenseList } from "@/components/expenses/expense-list";
import { AddExpenseForm } from "@/components/expenses/add-expense-form";
import { ExportDialog } from "@/components/expenses/export-dialog";

export default async function ExpensesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const expenses = await prisma.expense.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
  });

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Expenses</h1>
        <div className="flex gap-3">
          <ExportDialog expenses={expenses} />
          <AddExpenseForm />
        </div>
      </div>
      <ExpenseList expenses={expenses} />
    </div>
  );
}
