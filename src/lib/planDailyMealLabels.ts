import type { PlanDailyMealKey } from "@/lib/nutritionPlan";

// Apart from ./nutritionPlan, which brings the recipe catalogue: Semana only needs the labels.
export const planDailyMealLabels: Record<PlanDailyMealKey, string> = {
  preWorkout: "Pre-entreno",
  postWorkout: "Post-entreno",
  breakfast: "Desayuno",
  midMorning: "Media mañana",
  snack: "Merienda",
  bedtime: "Antes de dormir",
};
