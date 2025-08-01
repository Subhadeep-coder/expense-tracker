"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAIInsightsStore } from "@/store/ai-insight-store";
import { Sparkles } from "lucide-react";

export function AIInsightsCard() {
  const { insights, showInsights, loading } = useAIInsightsStore();

  if (!showInsights) return null;

  // Function to format markdown text
  const formatText = (text: string) => {
    // Split by double asterisks for bold text
    const parts = text.split(/(\*\*.*?\*\*)/g);

    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        // Remove the asterisks and make bold
        const boldText = part.slice(2, -2);
        return <strong key={index}>{boldText}</strong>;
      }
      return part;
    });
  };

  // Function to render formatted insights
  const renderInsights = () => {
    const lines = insights.split("\n").filter((line: string) => line.trim());

    return lines.map((line: string, index: number) => {
      const trimmedLine = line.trim();

      if (trimmedLine.match(/^\d+\./)) {
        // This is a numbered list item
        return (
          <div key={index} className="mb-3">
            <p className="text-gray-700 leading-relaxed">
              {formatText(trimmedLine)}
            </p>
          </div>
        );
      } else if (trimmedLine.startsWith("**") && trimmedLine.endsWith("**")) {
        // This is a heading
        return (
          <h3 key={index} className="font-semibold text-gray-900 mb-2 mt-4">
            {trimmedLine.slice(2, -2)}
          </h3>
        );
      } else if (trimmedLine) {
        // Regular paragraph
        return (
          <p key={index} className="text-gray-700 leading-relaxed mb-3">
            {formatText(trimmedLine)}
          </p>
        );
      }
      return null;
    });
  };

  return (
    <div className="mt-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Financial Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded animate-pulse w-4/5"></div>
              <div className="h-4 bg-gray-200 rounded animate-pulse w-3/5"></div>
              <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3"></div>
            </div>
          ) : (
            <div className="prose prose-gray max-w-none">
              {renderInsights()}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
