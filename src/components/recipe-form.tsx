'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PlusCircle, Trash2, Zap, Loader2 } from 'lucide-react';
import type { Recipe } from '@/types';
import { useEffect, useState } from 'react';
import { generateRecipeDetails } from '@/ai/flows/generate-recipe-details';
import { useToast } from '@/hooks/use-toast';

const recipeSchema = z.object({
  name: z.string().min(1, 'Recipe name is required.'),
  instructions: z.string().min(1, 'Instructions are required.'),
  servings: z.coerce.number().min(1, 'Servings must be at least 1.'),
  ingredients: z
    .array(
      z.object({
        name: z.string().min(1, 'Ingredient name is required.'),
        quantity: z.coerce.number().min(0.01, 'Quantity must be positive.'),
        unit: z.string().min(1, 'Unit is required.'),
      })
    )
    .min(1, 'At least one ingredient is required.'),
  macros: z.object({
      calories: z.coerce.number().min(0, "Cannot be negative"),
      protein: z.coerce.number().min(0, "Cannot be negative"),
      carbs: z.coerce.number().min(0, "Cannot be negative"),
      fat: z.coerce.number().min(0, "Cannot be negative"),
  })
});

type RecipeFormValues = z.infer<typeof recipeSchema>;

type RecipeFormProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (recipe: Omit<Recipe, 'id'> | Recipe) => void;
  recipe?: Recipe;
};

const defaultMacros = { calories: 0, protein: 0, carbs: 0, fat: 0 };

export function RecipeForm({ isOpen, onOpenChange, onSave, recipe }: RecipeFormProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();
  const form = useForm<RecipeFormValues>({
    resolver: zodResolver(recipeSchema),
    defaultValues: recipe || { name: '', instructions: '', servings: 1, ingredients: [{ name: '', quantity: 1, unit: '' }], macros: defaultMacros },
  });
  
  useEffect(() => {
    if (isOpen) {
        form.reset(recipe || { name: '', instructions: '', servings: 1, ingredients: [{ name: '', quantity: 1, unit: '' }], macros: defaultMacros });
    }
  }, [isOpen, recipe, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'ingredients',
  });

  const onSubmit = (data: RecipeFormValues) => {
    if (recipe) {
      onSave({ ...recipe, ...data });
    } else {
      onSave(data);
    }
  };

  const handleGenerateMacros = async () => {
    const { name, ingredients, servings } = form.getValues();
    if (!name || ingredients.some(i => !i.name || !i.quantity || !i.unit) || !servings) {
        toast({
            variant: "destructive",
            title: "Missing Information",
            description: "Please provide recipe name, ingredients, and servings before generating macros.",
        });
        return;
    }
    setIsGenerating(true);
    try {
        const result = await generateRecipeDetails({ name, ingredients, servings });
        form.setValue('macros', result.macros, { shouldValidate: true });
        toast({
            title: "Nutrients Generated!",
            description: "Macros have been calculated for your recipe.",
        });
    } catch (error) {
        console.error(error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to generate nutritional information. Please try again.",
        });
    } finally {
        setIsGenerating(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{recipe ? 'Edit Recipe' : 'Add New Recipe'}</DialogTitle>
          <DialogDescription>
            {recipe ? 'Update the details of your recipe.' : 'Fill in the details for your new recipe.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto p-2">
            <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Recipe Name</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g. Grandma's Lasagna" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                 <FormField
                control={form.control}
                name="servings"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Servings</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="e.g. 4" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            

            <div>
              <FormLabel>Ingredients</FormLabel>
              <div className="space-y-2 mt-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-center gap-2">
                    <FormField
                      control={form.control}
                      name={`ingredients.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input type="number" placeholder="Qty" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`ingredients.${index}.unit`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input placeholder="Unit (g, ml, item)" {...field} />
                          </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`ingredients.${index}.name`}
                      render={({ field }) => (
                        <FormItem className="flex-[2]">
                          <FormControl>
                            <Input placeholder="Ingredient Name" {...field} />
                          </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} disabled={fields.length <= 1}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
               <FormMessage>{form.formState.errors.ingredients?.message}</FormMessage>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => append({ name: '', quantity: 1, unit: '' })}
              >
                <PlusCircle className="mr-2 h-4 w-4" /> Add Ingredient
              </Button>
            </div>

            <FormField
              control={form.control}
              name="instructions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instructions</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Step 1..." className="min-h-[150px]" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
                <div className="flex justify-between items-center mb-2">
                    <FormLabel>Nutrition per Serving</FormLabel>
                    <Button type="button" size="sm" variant="outline" onClick={handleGenerateMacros} disabled={isGenerating}>
                        {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Zap className="mr-2 h-4 w-4" />}
                        Generate with AI
                    </Button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-3 border rounded-lg">
                    <FormField control={form.control} name="macros.calories" render={({ field }) => (<FormItem><FormLabel>Calories</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="macros.protein" render={({ field }) => (<FormItem><FormLabel>Protein (g)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="macros.carbs" render={({ field }) => (<FormItem><FormLabel>Carbs (g)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="macros.fat" render={({ field }) => (<FormItem><FormLabel>Fat (g)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
            </div>

             <DialogFooter className="pt-4">
                <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit">Save Recipe</Button>
             </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
