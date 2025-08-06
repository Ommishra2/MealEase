'use client';

import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, Plus, Trash2, Soup, Zap } from 'lucide-react';
import { RecipeForm } from './recipe-form';
import type { Recipe } from '@/types';
import { generateRecipeDetails } from '@/ai/flows/generate-recipe-details';

type RecipeBookProps = {
  recipes: Recipe[];
  onAddRecipe: (recipe: Omit<Recipe, 'id'>) => void;
  onUpdateRecipe: (recipe: Recipe) => void;
  onDeleteRecipe: (recipeId: string) => void;
};

export function RecipeBook({ recipes, onAddRecipe, onUpdateRecipe, onDeleteRecipe }: RecipeBookProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | undefined>(undefined);

  const handleAddNew = () => {
    setEditingRecipe(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setIsFormOpen(true);
  };
  
  const handleSave = (recipeData: Omit<Recipe, 'id'> | Recipe) => {
    if ('id' in recipeData) {
      onUpdateRecipe(recipeData);
    } else {
      onAddRecipe(recipeData);
    }
    setIsFormOpen(false);
  }

  return (
    <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold font-headline tracking-tight">My Recipe Book</h2>
            <p className="text-muted-foreground mt-2">Your personal collection of culinary creations.</p>
        </div>
        <Card className="rounded-xl shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
            <CardTitle className="text-lg">All Recipes</CardTitle>
            <Button onClick={handleAddNew} className="rounded-full">
              <Plus className="mr-2 h-4 w-4" /> Add Recipe
            </Button>
          </CardHeader>
          <CardContent className="p-4">
            {recipes.length > 0 ? (
              <Accordion type="single" collapsible className="w-full">
                {recipes.map((recipe) => (
                  <AccordionItem value={recipe.id} key={recipe.id} className="border-b-0 mb-2">
                     <div className="flex items-center justify-between w-full group bg-secondary/50 hover:bg-secondary/80 rounded-lg p-2 pr-4 transition-all duration-300 hover:scale-105">
                        <AccordionTrigger className="font-headline text-base hover:no-underline p-2 rounded-lg flex-1 justify-start">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-full text-primary">
                              <Soup className="h-5 w-5"/>
                            </div>
                            <span>{recipe.name}</span>
                          </div>
                        </AccordionTrigger>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                           <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => handleEdit(recipe)}>
                              <Edit className="h-4 w-4"/>
                              <span className="sr-only">Edit Recipe</span>
                           </Button>
                           <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-destructive/10" onClick={() => onDeleteRecipe(recipe.id)}>
                              <Trash2 className="h-4 w-4 text-destructive/80"/>
                              <span className="sr-only">Delete Recipe</span>
                           </Button>
                        </div>
                      </div>
                    <AccordionContent className="p-4 bg-card rounded-b-lg mt-[-2px]">
                      <div className="grid md:grid-cols-3 gap-6">
                        <div className="md:col-span-1">
                          <h4 className="font-semibold mb-3 text-primary">Ingredients</h4>
                          <ul className="space-y-2 text-sm">
                            {recipe.ingredients.map((ing, index) => (
                              <li key={index} className="flex items-center">
                                <span className="text-primary font-bold mr-2">&bull;</span>
                                {ing.quantity} {ing.unit} - {ing.name}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="md:col-span-2">
                          <h4 className="font-semibold mb-3 text-primary">Instructions</h4>
                          <p className="text-sm whitespace-pre-wrap leading-relaxed">{recipe.instructions}</p>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t">
                        <h4 className="font-semibold mb-3 text-primary">Nutrition per serving</h4>
                        <div className="flex justify-around text-sm text-center">
                            <div><span className="font-bold block">{recipe.macros.calories}</span><span>Calories</span></div>
                            <div><span className="font-bold block">{recipe.macros.protein}g</span><span>Protein</span></div>
                            <div><span className="font-bold block">{recipe.macros.carbs}g</span><span>Carbs</span></div>
                            <div><span className="font-bold block">{recipe.macros.fat}g</span><span>Fat</span></div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <p className="text-lg mb-2">Your recipe book is empty.</p>
                <Button variant="link" onClick={handleAddNew} className="text-lg">Add your first recipe</Button>
              </div>
            )}
          </CardContent>
          <RecipeForm
            isOpen={isFormOpen}
            onOpenChange={setIsFormOpen}
            onSave={handleSave}
            recipe={editingRecipe}
          />
        </Card>
    </div>
  );
}
