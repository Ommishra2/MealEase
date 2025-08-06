'use client';

import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { RecipeForm } from './recipe-form';
import type { Recipe } from '@/types';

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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>My Recipes</CardTitle>
        <Button onClick={handleAddNew}>
          <Plus className="mr-2 h-4 w-4" /> Add Recipe
        </Button>
      </CardHeader>
      <CardContent>
        {recipes.length > 0 ? (
          <Accordion type="single" collapsible className="w-full">
            {recipes.map((recipe) => (
              <AccordionItem value={recipe.id} key={recipe.id}>
                <AccordionTrigger className="font-headline text-lg hover:no-underline">
                  <div className="flex items-center justify-between w-full pr-4">
                    <span>{recipe.name}</span>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => {e.stopPropagation(); handleEdit(recipe)}}>
                          <Edit className="h-4 w-4"/>
                          <span className="sr-only">Edit Recipe</span>
                       </Button>
                       <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10" onClick={(e) => {e.stopPropagation(); onDeleteRecipe(recipe.id)}}>
                          <Trash2 className="h-4 w-4 text-destructive/80"/>
                          <span className="sr-only">Delete Recipe</span>
                       </Button>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="p-4 bg-background/50 rounded-md">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="md:col-span-1">
                      <h4 className="font-semibold mb-2">Ingredients</h4>
                      <ul className="list-disc pl-5 space-y-1 text-sm">
                        {recipe.ingredients.map((ing, index) => (
                          <li key={index}>
                            {ing.quantity} {ing.unit} {ing.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="md:col-span-2">
                      <h4 className="font-semibold mb-2">Instructions</h4>
                      <p className="text-sm whitespace-pre-wrap">{recipe.instructions}</p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <p>No recipes found.</p>
            <Button variant="link" onClick={handleAddNew}>Add your first recipe</Button>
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
  );
}
