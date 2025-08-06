'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BmiCalculator } from './bmi-calculator';
import type { PlannedMeal, BmiData } from '@/types';
import { Progress } from "@/components/ui/progress"

type HealthTrackerProps = {
  plannedMeals: PlannedMeal[];
};

type CalorieGoals = {
  maintenance: number;
  cutting: number;
  bulking: number;
};

export function HealthTracker({ plannedMeals }: HealthTrackerProps) {
  const [calorieGoals, setCalorieGoals] = useState<CalorieGoals | null>(null);

  const today = new Date().toLocaleString('en-us', { weekday: 'long' });
  const mealsToday = plannedMeals.filter(meal => meal.dayOfWeek === today && !meal.eaten);

  const totalCaloriesToday = mealsToday.reduce((total, meal) => total + meal.recipe.macros.calories, 0);
  const totalProteinToday = mealsToday.reduce((total, meal) => total + meal.recipe.macros.protein, 0);
  const totalCarbsToday = mealsToday.reduce((total, meal) => total + meal.recipe.macros.carbs, 0);
  const totalFatToday = mealsToday.reduce((total, meal) => total + meal.recipe.macros.fat, 0);
  
  const handleBmiCalculated = (goals: CalorieGoals) => {
    setCalorieGoals(goals);
  }

  const getProgress = (value: number, goal: number) => {
    if (!goal) return 0;
    return (value / goal) * 100;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center">
        <h2 className="text-3xl font-bold font-headline tracking-tight">Health Tracker</h2>
        <p className="text-muted-foreground mt-2">Monitor your health and nutrition goals.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <BmiCalculator onBmiCalculated={handleBmiCalculated}/>
        </div>
        <div className="lg:col-span-2">
            <Card className="rounded-xl shadow-lg">
                <CardHeader>
                    <CardTitle className="text-center font-headline text-lg text-primary">Today's Nutrition ({today})</CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                    {calorieGoals ? (
                        <>
                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-semibold">Calories</span>
                                <span className="text-sm">{totalCaloriesToday.toFixed(0)} / {calorieGoals.maintenance.toFixed(0)} kcal</span>
                            </div>
                            <Progress value={getProgress(totalCaloriesToday, calorieGoals.maintenance)} />
                        </div>
                         <div>
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-semibold">Protein</span>
                                <span className="text-sm">{totalProteinToday.toFixed(0)}g</span>
                            </div>
                        </div>
                         <div>
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-semibold">Carbohydrates</span>
                                <span className="text-sm">{totalCarbsToday.toFixed(0)}g</span>
                            </div>
                        </div>
                         <div>
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-semibold">Fat</span>
                                <span className="text-sm">{totalFatToday.toFixed(0)}g</span>
                            </div>
                        </div>
                        </>
                    ) : (
                        <div className="text-center text-muted-foreground py-8">
                            <p>Calculate your BMI and calorie goals to see your progress.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
