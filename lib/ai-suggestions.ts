import { generateText } from "ai";
import { groq } from "@ai-sdk/groq";

export interface ExpenseData {
  category: string;
  amount: number;
  date: string;
  type: "INCOME" | "EXPENSE";
}

export async function generateExpenseSuggestions(expenses: ExpenseData[]) {
  try {
    const expenseData = JSON.stringify(expenses.slice(-30)); // Last 30 expenses

    const { text } = await generateText({
      model: groq("llama-3.3-70b-versatile"),
      system: `You are a financial advisor. Analyze the expense data and provide 3-4 actionable suggestions for better financial management. Keep suggestions concise and practical.`,
      prompt: `Analyze this expense data and provide financial suggestions: ${expenseData}`,
    });

    return text;
  } catch (error) {
    console.error("Error generating AI suggestions:", error);
    return "Unable to generate suggestions at the moment. Please try again later.";
  }
}
