export type Ingredient = {
  name: string;
  quantity: number;
  unit: string;
};

export type Recipe = {
  id: string;
  name: string;
  ingredients: Ingredient[];
  instructions: string;
};

export type PlannedMeal = {
  id: string;
  dayOfWeek: string;
  recipe: Recipe;
  eaten: boolean;
};

export type ShoppingListItem = {
    name: string;
    quantity: number;
    unit: string;
}

// For AI function input, matching the Zod schema
export type PlannedMealForAI = {
  dayOfWeek: string;
  recipe: {
    name: string;
    ingredients: Ingredient[];
  }
}
