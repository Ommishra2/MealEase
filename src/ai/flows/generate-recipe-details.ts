'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating recipe nutritional details.
 *
 * - generateRecipeDetails - A function that generates macros for a recipe.
 * - GenerateRecipeDetailsInput - The input type for the generateRecipeDetails function.
 * - GenerateRecipeDetailsOutput - The return type for the generateRecipeDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IngredientSchema = z.object({
  name: z.string().describe('The name of the ingredient'),
  quantity: z.number().describe('The quantity of the ingredient'),
  unit: z.string().describe('The unit of measurement for the ingredient'),
});

const GenerateRecipeDetailsInputSchema = z.object({
  name: z.string().describe('The name of the recipe'),
  ingredients: z.array(IngredientSchema).describe('The list of ingredients'),
  servings: z.number().describe('The number of servings the recipe makes'),
});
export type GenerateRecipeDetailsInput = z.infer<typeof GenerateRecipeDetailsInputSchema>;

const GenerateRecipeDetailsOutputSchema = z.object({
  macros: z.object({
    calories: z.number().describe('The total calories per serving'),
    protein: z.number().describe('The total protein in grams per serving'),
    carbs: z.number().describe('The total carbohydrates in grams per serving'),
    fat: z.number().describe('The total fat in grams per serving'),
  }).describe('The macronutrient information for one serving of the recipe'),
});
export type GenerateRecipeDetailsOutput = z.infer<typeof GenerateRecipeDetailsOutputSchema>;

export async function generateRecipeDetails(input: GenerateRecipeDetailsInput): Promise<GenerateRecipeDetailsOutput> {
  return generateRecipeDetailsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRecipeDetailsPrompt',
  input: {schema: GenerateRecipeDetailsInputSchema},
  output: {schema: GenerateRecipeDetailsOutputSchema},
  prompt: `You are a professional nutritionist. Based on the following recipe details, calculate the macronutrients per serving. Provide a realistic estimate for calories, protein, carbohydrates, and fat.

Recipe Name: {{name}}
Servings: {{servings}}
Ingredients:
{{#each ingredients}}
  - {{quantity}} {{unit}} {{name}}
{{/each}}

Please provide the nutritional information for a single serving. Ensure your response uses the specified output schema.`,
});

const generateRecipeDetailsFlow = ai.defineFlow(
  {
    name: 'generateRecipeDetailsFlow',
    inputSchema: GenerateRecipeDetailsInputSchema,
    outputSchema: GenerateRecipeDetailsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
