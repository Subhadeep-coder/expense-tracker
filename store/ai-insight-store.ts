import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AIInsightsState {
  insights: string;
  showInsights: boolean;
  loading: boolean;
  setInsights: (insights: string) => void;
  setShowInsights: (show: boolean) => void;
  setLoading: (loading: boolean) => void;
  generateInsights: (expenses: any[]) => Promise<void>;
}

export const useAIInsightsStore = create<AIInsightsState>()(
  persist(
    (set, get) => ({
      insights: "",
      showInsights: false,
      loading: false,
      setInsights: (insights) => set({ insights }),
      setShowInsights: (showInsights) => set({ showInsights }),
      setLoading: (loading) => set({ loading }),
      generateInsights: async (expenses) => {
        if (expenses.length === 0) {
          set({
            insights: "Add some expenses to get AI-powered financial insights.",
            showInsights: true,
            loading: false,
          });
          return;
        }

        set({ loading: true, showInsights: true });

        try {
          const response = await fetch("/api/ai/insights", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ expenses }),
          });
          const data = await response.json();
          set({ insights: data.insights, loading: false });
        } catch (error) {
          console.error("Error generating insights:", error);
          set({
            insights:
              "Unable to generate insights at the moment. Please try again later.",
            loading: false,
          });
        }
      },
    }),
    {
      name: "ai-insights-store",
      partialize: (state) => ({
        insights: state.insights,
        showInsights: state.showInsights,
      }),
    },
  ),
);
