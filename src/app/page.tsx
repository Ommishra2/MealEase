'use client';

import { useState } from 'react';
import { BookMarked, CalendarDays, ShoppingCart, UtensilsCrossed } from 'lucide-react';
import type { PlannedMeal, Recipe, ShoppingListItem, PlannedMealForAI } from '@/types';
import { generateShoppingList } from '@/ai/flows/generate-shopping-list';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MealPlanner } from '@/components/meal-planner';
import { RecipeBook } from '@/components/recipe-book';
import { ShoppingListComponent } from '@/components/shopping-list';
import { useToast } from "@/hooks/use-toast";

const initialRecipes: Recipe[] = [
  {
    id: '1',
    name: 'Spaghetti Bolognese',
    instructions: '1. Brown the mince. 2. Add onions and garlic. 3. Add tomatoes and simmer. 4. Cook spaghetti. 5. Serve.',
    ingredients: [
      { name: 'Spaghetti', quantity: 500, unit: 'g' },
      { name: 'Minced Beef', quantity: 500, unit: 'g' },
      { name: 'Onion', quantity: 1, unit: 'item' },
      { name: 'Chopped Tomatoes', quantity: 400, unit: 'g' },
    ],
  },
  {
    id: '2',
    name: 'Chicken Caesar Salad',
    instructions: '1. Grill chicken. 2. Chop lettuce. 3. Mix with dressing and croutons. 4. Top with chicken and parmesan.',
    ingredients: [
      { name: 'Chicken Breast', quantity: 2, unit: 'item' },
      { name: 'Romaine Lettuce', quantity: 1, unit: 'head' },
      { name: 'Caesar Dressing', quantity: 100, unit: 'ml' },
      { name: 'Croutons', quantity: 50, unit: 'g' },
      { name: 'Parmesan Cheese', quantity: 30, unit: 'g' },
    ],
  },
];

const initialPlannedMeals: PlannedMeal[] = [
    { id: '1', dayOfWeek: 'Monday', recipe: initialRecipes[0], eaten: false },
    { id: '2', dayOfWeek: 'Wednesday', recipe: initialRecipes[1], eaten: true },
    { id: '3', dayOfWeek: 'Friday', recipe: initialRecipes[0], eaten: false },
];

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function Home() {
  const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes);
  const [plannedMeals, setPlannedMeals] = useState<PlannedMeal[]>(initialPlannedMeals);
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const handleAddRecipe = (recipe: Omit<Recipe, 'id'>) => {
    const newRecipe = { ...recipe, id: new Date().toISOString() };
    setRecipes([...recipes, newRecipe]);
  };

  const handleUpdateRecipe = (updatedRecipe: Recipe) => {
    setRecipes(recipes.map((r) => (r.id === updatedRecipe.id ? updatedRecipe : r)));
    setPlannedMeals(plannedMeals.map((pm) => 
      pm.recipe.id === updatedRecipe.id ? {...pm, recipe: updatedRecipe} : pm
    ));
  };

  const handleDeleteRecipe = (recipeId: string) => {
    setRecipes(recipes.filter((r) => r.id !== recipeId));
    setPlannedMeals(plannedMeals.filter((pm) => pm.recipe.id !== recipeId));
  };

  const handleAddMeal = (day: string, recipeId: string) => {
    const recipe = recipes.find((r) => r.id === recipeId);
    if (recipe) {
      const newMeal: PlannedMeal = {
        id: new Date().toISOString(),
        dayOfWeek: day,
        recipe: recipe,
        eaten: false,
      };
      setPlannedMeals([...plannedMeals, newMeal]);
    }
  };

  const handleToggleMealEaten = (mealId: string) => {
    setPlannedMeals(
      plannedMeals.map((meal) =>
        meal.id === mealId ? { ...meal, eaten: !meal.eaten } : meal
      )
    );
  };
  
  const handleDeleteMeal = (mealId: string) => {
    setPlannedMeals(plannedMeals.filter((meal) => meal.id !== mealId));
  };


  const handleGenerateShoppingList = async () => {
    if (plannedMeals.length === 0) {
      toast({
        variant: "destructive",
        title: "No meals planned",
        description: "Please plan some meals before generating a shopping list.",
      });
      return;
    }
    setIsGenerating(true);
    try {
      const mealsForAI: PlannedMealForAI[] = plannedMeals
        .filter(meal => !meal.eaten)
        .map((meal) => ({
          dayOfWeek: meal.dayOfWeek,
          recipe: {
            name: meal.recipe.name,
            ingredients: meal.recipe.ingredients,
          },
      }));
      
      if (mealsForAI.length === 0) {
        toast({
          title: "All meals eaten!",
          description: "Nothing to shop for. Plan more meals or un-eat some!",
        });
        setShoppingList([]);
        return;
      }

      const result = await generateShoppingList({ plannedMeals: mealsForAI });
      setShoppingList(result.shoppingList);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate shopping list. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between p-4 border-b border-border shadow-sm">
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline">MealEase</h1>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6">
        <Tabs defaultValue="planner" className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-lg mx-auto">
            <TabsTrigger value="planner">
              <CalendarDays className="h-4 w-4 mr-2" /> Planner
            </TabsTrigger>
            <TabsTrigger value="recipes">
              <BookMarked className="h-4 w-4 mr-2" /> Recipes
            </TabsTrigger>
            <TabsTrigger value="shopping-list">
              <ShoppingCart className="h-4 w-4 mr-2" /> Shopping List
            </TabsTrigger>
          </TabsList>

          <TabsContent value="planner" className="mt-6">
            <MealPlanner
              days={DAYS_OF_WEEK}
              plannedMeals={plannedMeals}
              recipes={recipes}
              onAddMeal={handleAddMeal}
              onToggleMealEaten={handleToggleMealEaten}
              onDeleteMeal={handleDeleteMeal}
            />
          </TabsContent>

          <TabsContent value="recipes" className="mt-6">
            <RecipeBook
              recipes={recipes}
              onAddRecipe={handleAddRecipe}
              onUpdateRecipe={handleUpdateRecipe}
              onDeleteRecipe={handleDeleteRecipe}
            />
          </TabsContent>

          <TabsContent value="shopping-list" className="mt-6">
            <ShoppingListComponent
              shoppingList={shoppingList}
              onGenerate={handleGenerateShoppingList}
              isGenerating={isGenerating}
            />
          </TabsContent>
        </Tabs>
      </main>

      <footer className="py-4 text-center text-sm text-muted-foreground border-t">
        <p>Made with ❤️ for easy meal planning.</p>
      </footer>
    </div>
  );
}
