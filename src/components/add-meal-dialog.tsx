'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PlusCircle } from 'lucide-react';
import type { Recipe } from '@/types';

type AddMealDialogProps = {
  day: string;
  recipes: Recipe[];
  onAddMeal: (day: string, recipeId: string) => void;
};

export function AddMealDialog({ day, recipes, onAddMeal }: AddMealDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState('');

  const handleAdd = () => {
    if (selectedRecipe) {
      onAddMeal(day, selectedRecipe);
      setIsOpen(false);
      setSelectedRecipe('');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="w-full justify-start">
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Meal
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Meal to {day}</DialogTitle>
          <DialogDescription>
            Select a recipe to add to your meal plan for this day.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Select onValueChange={setSelectedRecipe} value={selectedRecipe}>
            <SelectTrigger>
              <SelectValue placeholder="Select a recipe" />
            </SelectTrigger>
            <SelectContent>
              {recipes.length > 0 ? (
                recipes.map((recipe) => (
                  <SelectItem key={recipe.id} value={recipe.id}>
                    {recipe.name}
                  </SelectItem>
                ))
              ) : (
                <div className="p-4 text-sm text-muted-foreground">No recipes available. Please add a recipe first.</div>
              )}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" onClick={handleAdd} disabled={!selectedRecipe}>
            Add Meal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
