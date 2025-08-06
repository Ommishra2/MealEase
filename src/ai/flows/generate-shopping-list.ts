'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a consolidated shopping list from a list of planned meals.
 *
 * - generateShoppingList - A function that generates a shopping list from planned meals.
 * - GenerateShoppingListInput - The input type for the generateShoppingList function.
 * - GenerateShoppingListOutput - The return type for the generateShoppingList function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecipeSchema = z.object({
  name: z.string().describe('The name of the recipe'),
  ingredients: z.array(
    z.object({
      name: z.string().describe('The name of the ingredient'),
      quantity: z.number().describe('The quantity of the ingredient'),
      unit: z.string().describe('The unit of measurement for the ingredient'),
    })
  ).describe('The ingredients required for the recipe'),
});

const PlannedMealSchema = z.object({
  dayOfWeek: z.string().describe('The day of the week the meal is planned for'),
  recipe: RecipeSchema.describe('The recipe planned for the meal'),
});

const GenerateShoppingListInputSchema = z.object({
  plannedMeals: z.array(PlannedMealSchema).describe('The list of planned meals for the week'),
});
export type GenerateShoppingListInput = z.infer<typeof GenerateShoppingListInputSchema>;

const ShoppingListItemSchema = z.object({
  name: z.string().describe('The name of the ingredient'),
  quantity: z.number().describe('The total quantity of the ingredient needed'),
  unit: z.string().describe('The unit of measurement for the ingredient'),
});

const GenerateShoppingListOutputSchema = z.object({
  shoppingList: z.array(ShoppingListItemSchema).describe('The consolidated shopping list'),
});
export type GenerateShoppingListOutput = z.infer<typeof GenerateShoppingListOutputSchema>;

export async function generateShoppingList(input: GenerateShoppingListInput): Promise<GenerateShoppingListOutput> {
  return generateShoppingListFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateShoppingListPrompt',
  input: {schema: GenerateShoppingListInputSchema},
  output: {schema: GenerateShoppingListOutputSchema},
  prompt: `You are a helpful shopping assistant. You will generate a consolidated shopping list based on the user's planned meals for the week.

Here are the planned meals:
{{#each plannedMeals}}
  - {{dayOfWeek}}: {{recipe.name}}
    Ingredients:
    {{#each recipe.ingredients}}
      - {{quantity}} {{unit}} {{name}}
    {{/each}}
{{/each}}

Generate a consolidated shopping list with the total quantity of each ingredient needed, using the output schema.`, 
});

const generateShoppingListFlow = ai.defineFlow(
  {
    name: 'generateShoppingListFlow',
    inputSchema: GenerateShoppingListInputSchema,
    outputSchema: GenerateShoppingListOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
