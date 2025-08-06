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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
      {days.map((day) => {
        const mealsForDay = plannedMeals.filter((meal) => meal.dayOfWeek === day);
        return (
          <Card key={day} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-center font-headline">{day}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-2">
              <div className="flex-1 space-y-2">
                {mealsForDay.length > 0 ? (
                  mealsForDay.map((meal) => (
                    <div
                      key={meal.id}
                      className="flex items-center justify-between p-2 rounded-md bg-background/80"
                    >
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`eaten-${meal.id}`}
                          checked={meal.eaten}
                          onCheckedChange={() => onToggleMealEaten(meal.id)}
                          aria-label={`Mark ${meal.recipe.name} as eaten`}
                        />
                        <label
                          htmlFor={`eaten-${meal.id}`}
                          className={`text-sm ${meal.eaten ? 'line-through text-muted-foreground' : ''}`}
                        >
                          {meal.recipe.name}
                        </label>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => onDeleteMeal(meal.id)}
                        aria-label={`Delete ${meal.recipe.name}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive/70" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-center text-muted-foreground pt-4">No meals planned.</div>
                )}
              </div>
              <AddMealDialog day={day} recipes={recipes} onAddMeal={onAddMeal} />
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
