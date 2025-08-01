"use client";

import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useAIInsightsStore } from "@/store/ai-insight-store";

interface AIInsightsProps {
  expenses: any[];
}

// Component for the button only
export function AIInsightsButton({ expenses }: AIInsightsProps) {
  const { loading, generateInsights } = useAIInsightsStore();

  return (
    <Button
      onClick={() => generateInsights(expenses)}
      disabled={loading}
      className="bg-gray-900 hover:bg-gray-800 text-white"
    >
      <Sparkles className="h-4 w-4 mr-2" />
      {loading ? "Generating..." : "AI Suggestions"}
    </Button>
  );
}
