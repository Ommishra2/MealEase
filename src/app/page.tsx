'use client';

import { useState } from 'react';
import { BookMarked, CalendarDays, PanelLeft, ShoppingCart, UtensilsCrossed, HeartPulse } from 'lucide-react';
import type { PlannedMeal, Recipe, ShoppingListItem, PlannedMealForAI } from '@/types';
import { generateShoppingList } from '@/ai/flows/generate-shopping-list';
import { MealPlanner } from '@/components/meal-planner';
import { RecipeBook } from '@/components/recipe-book';
import { ShoppingListComponent } from '@/components/shopping-list';
import { HealthTracker } from '@/components/health-tracker';
import { useToast } from "@/hooks/use-toast";
import { Sidebar, SidebarContent, SidebarFooter, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';

const initialRecipes: Recipe[] = [
  {
    id: '1',
    name: 'Paneer Butter Masala',
    instructions: '1. Sauté onions, ginger, and garlic. 2. Add tomato puree and cook. 3. Add spices and paneer. 4. Finish with cream and kasuri methi.',
    ingredients: [
      { name: 'Paneer', quantity: 250, unit: 'g' },
      { name: 'Onion', quantity: 2, unit: 'item' },
      { name: 'Tomato Puree', quantity: 200, unit: 'g' },
      { name: 'Cashews', quantity: 50, unit: 'g' },
      { name: 'Cream', quantity: 100, unit: 'ml' },
      { name: 'Garam Masala', quantity: 1, unit: 'tbsp' },
    ],
    servings: 4,
    macros: { calories: 450, protein: 18, carbs: 15, fat: 35 },
  },
  {
    id: '2',
    name: 'Dal Tadka',
    instructions: '1. Pressure cook lentils with turmeric. 2. Prepare tadka with ghee, cumin, asafoetida, and dried red chilies. 3. Pour tadka over cooked dal.',
    ingredients: [
      { name: 'Toor Dal', quantity: 200, unit: 'g' },
      { name: 'Onion', quantity: 1, unit: 'item' },
      { name: 'Tomato', quantity: 1, unit: 'item' },
      { name: 'Ghee', quantity: 2, unit: 'tbsp' },
      { name: 'Cumin Seeds', quantity: 1, unit: 'tsp' },
      { name: 'Turmeric Powder', quantity: 0.5, unit: 'tsp' },
    ],
    servings: 4,
    macros: { calories: 300, protein: 12, carbs: 40, fat: 10 },
  },
   {
    id: '3',
    name: 'Aloo Gobi',
    instructions: '1. Sauté cumin seeds in oil. 2. Add onions and ginger-garlic paste. 3. Add potatoes, cauliflower, and spices. 4. Cook until tender.',
    ingredients: [
      { name: 'Potatoes', quantity: 2, unit: 'item' },
      { name: 'Cauliflower', quantity: 1, unit: 'head' },
      { name: 'Onion', quantity: 1, unit: 'item' },
      { name: 'Turmeric Powder', quantity: 1, unit: 'tsp' },
      { name: 'Coriander Powder', quantity: 1, unit: 'tsp' },
      { name: 'Oil', quantity: 2, unit: 'tbsp' },
    ],
    servings: 4,
    macros: { calories: 250, protein: 5, carbs: 30, fat: 12 },
  },
];

const initialPlannedMeals: PlannedMeal[] = [
    { id: '1', dayOfWeek: 'Monday', recipe: initialRecipes[0], eaten: false },
    { id: '2', dayOfWeek: 'Wednesday', recipe: initialRecipes[1], eaten: true },
    { id: '3', dayOfWeek: 'Friday', recipe: initialRecipes[2], eaten: false },
];

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function MainContent() {
  const [activeTab, setActiveTab] = useState('planner');
  const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes);
  const [plannedMeals, setPlannedMeals] = useState<PlannedMeal[]>(initialPlannedMeals);
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();
  const { open: sidebarOpen } = useSidebar();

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

  const renderContent = () => {
    switch (activeTab) {
      case 'planner':
        return <MealPlanner
          days={DAYS_OF_WEEK}
          plannedMeals={plannedMeals}
          recipes={recipes}
          onAddMeal={handleAddMeal}
          onToggleMealEaten={handleToggleMealEaten}
          onDeleteMeal={handleDeleteMeal}
        />;
      case 'recipes':
        return <RecipeBook
          recipes={recipes}
          onAddRecipe={handleAddRecipe}
          onUpdateRecipe={handleUpdateRecipe}
          onDeleteRecipe={handleDeleteRecipe}
        />;
      case 'shopping-list':
        return <ShoppingListComponent
          shoppingList={shoppingList}
          onGenerate={handleGenerateShoppingList}
          isGenerating={isGenerating}
        />;
      case 'health-tracker':
        return <HealthTracker plannedMeals={plannedMeals} />;
      default:
        return null;
    }
  }

  return (
    <>
       <Sidebar variant="floating" collapsible="icon">
        <div className="flex items-center gap-2 p-2">
           <UtensilsCrossed className="h-8 w-8 text-primary" />
           <h1 className="text-2xl font-bold font-headline group-data-[collapsible=icon]:hidden">MealEase</h1>
        </div>
        <SidebarContent>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton isActive={activeTab === 'planner'} onClick={() => setActiveTab('planner')} tooltip="Planner">
                        <CalendarDays />
                        <span>Planner</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton isActive={activeTab === 'recipes'} onClick={() => setActiveTab('recipes')} tooltip="Recipes">
                        <BookMarked />
                        <span>Recipes</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton isActive={activeTab === 'shopping-list'} onClick={() => setActiveTab('shopping-list')} tooltip="Shopping List">
                        <ShoppingCart />
                        <span>Shopping List</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton isActive={activeTab === 'health-tracker'} onClick={() => setActiveTab('health-tracker')} tooltip="Health Tracker">
                        <HeartPulse />
                        <span>Health Tracker</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <ThemeToggle />
        </SidebarFooter>
       </Sidebar>

      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b border-border shadow-sm bg-card md:hidden sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold font-headline">MealEase</h1>
          </div>
          <SidebarTrigger>
            <PanelLeft/>
          </SidebarTrigger>
        </header>
        <main className="flex-1 p-4 md:p-6">
            {renderContent()}
        </main>
        <footer className="py-4 text-center text-sm text-muted-foreground border-t">
          <p>Made with ❤️ for easy meal planning.</p>
        </footer>
      </SidebarInset>
    </>
  );
}

export default function Home() {
    return <MainContent />
}
