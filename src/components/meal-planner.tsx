'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { AddMealDialog } from './add-meal-dialog';
import { Trash2 } from 'lucide-react';
import type { PlannedMeal, Recipe } from '@/types';

type MealPlannerProps = {
  days: string[];
  plannedMeals: PlannedMeal[];
  recipes: Recipe[];
  onAddMeal: (day: string, recipeId: string) => void;
  onToggleMealEaten: (mealId: string) => void;
  onDeleteMeal: (mealId: string) => void;
};

export function MealPlanner({
  days,
  plannedMeals,
  recipes,
  onAddMeal,
  onToggleMealEaten,
  onDeleteMeal,
}: MealPlannerProps) {
  return (
    <div className="space-y-6">
       <div className="text-center">
            <h2 className="text-3xl font-bold font-headline tracking-tight">Weekly Meal Planner</h2>
            <p className="text-muted-foreground mt-2">Plan your meals for the week ahead.</p>
        </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {days.map((day) => {
          const mealsForDay = plannedMeals.filter((meal) => meal.dayOfWeek === day);
          return (
            <Card key={day} className="flex flex-col rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardHeader className="bg-primary/10">
                <CardTitle className="text-center font-headline text-lg text-primary">{day}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col gap-3 p-4">
                <div className="flex-1 space-y-2">
                  {mealsForDay.length > 0 ? (
                    mealsForDay.map((meal) => (
                      <div
                        key={meal.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-card group"
                      >
                        <div className="flex items-center gap-3">
                          <Checkbox
                            id={`eaten-${meal.id}`}
                            checked={meal.eaten}
                            onCheckedChange={() => onToggleMealEaten(meal.id)}
                            aria-label={`Mark ${meal.recipe.name} as eaten`}
                            className="h-5 w-5 rounded-full"
                          />
                          <label
                            htmlFor={`eaten-${meal.id}`}
                            className={`text-sm font-medium ${meal.eaten ? 'line-through text-muted-foreground' : ''}`}
                          >
                            {meal.recipe.name}
                          </label>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => onDeleteMeal(meal.id)}
                          aria-label={`Delete ${meal.recipe.name}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive/70" />
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-center text-muted-foreground pt-6">No meals planned.</div>
                  )}
                </div>
                <AddMealDialog day={day} recipes={recipes} onAddMeal={onAddMeal} />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
