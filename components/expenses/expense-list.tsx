import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface ExpenseListProps {
  expenses: any[];
}

export function ExpenseList({ expenses }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <p className="text-gray-500">
            No expenses found. Add your first expense!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {expenses.map((expense) => (
        <Card key={expense.id}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-gray-900">
                    {expense.title}
                  </h3>
                  <Badge variant="secondary">{expense.category}</Badge>
                  <Badge
                    variant={expense.type === "INCOME" ? "default" : "outline"}
                  >
                    {expense.type}
                  </Badge>
                </div>
                {expense.description && (
                  <p className="text-sm text-gray-600 mb-2">
                    {expense.description}
                  </p>
                )}
                <p className="text-sm text-gray-500">
                  {format(new Date(expense.date), "MMM dd, yyyy")}
                </p>
              </div>
              <div
                className={`text-xl font-bold ${expense.type === "INCOME" ? "text-green-600" : "text-gray-900"}`}
              >
                {expense.type === "INCOME" ? "+" : "-"}$
                {expense.amount.toFixed(2)}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
