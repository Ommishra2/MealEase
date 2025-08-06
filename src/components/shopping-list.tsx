'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Zap, ShoppingBasket } from 'lucide-react';
import type { ShoppingListItem } from '@/types';
import { useState } from 'react';

type ShoppingListComponentProps = {
  shoppingList: ShoppingListItem[];
  onGenerate: () => Promise<void>;
  isGenerating: boolean;
};

export function ShoppingListComponent({ shoppingList, onGenerate, isGenerating }: ShoppingListComponentProps) {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  const handleCheckChange = (itemName: string) => {
    const newCheckedItems = new Set(checkedItems);
    if (newCheckedItems.has(itemName)) {
      newCheckedItems.delete(itemName);
    } else {
      newCheckedItems.add(itemName);
    }
    setCheckedItems(newCheckedItems);
  };
  
  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold font-headline tracking-tight">Smart Shopping List</h2>
        <p className="text-muted-foreground mt-2">
          Generated from your uneaten planned meals. Click the button to update.
        </p>
      </div>
      <Card className="rounded-xl shadow-lg">
        <CardHeader className="p-4 flex flex-row justify-center">
          <Button onClick={onGenerate} disabled={isGenerating} size="lg" className="rounded-full shadow-lg hover:shadow-xl transition-shadow transform hover:-translate-y-1">
            {isGenerating ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Zap className="mr-2 h-5 w-5" />
            )}
            Generate Shopping List
          </Button>
        </CardHeader>
        <CardContent className="p-4">
          {shoppingList.length > 0 ? (
            <ul className="space-y-2">
              {shoppingList.map((item, index) => (
                <li key={index} className="flex items-center gap-4 p-3 rounded-lg bg-card hover:bg-secondary/50 transition-colors">
                  <Checkbox
                    id={`item-${index}`}
                    checked={checkedItems.has(item.name)}
                    onCheckedChange={() => handleCheckChange(item.name)}
                    className="h-5 w-5"
                  />
                  <label
                    htmlFor={`item-${index}`}
                    className={`flex-1 text-sm ${checkedItems.has(item.name) ? 'line-through text-muted-foreground' : ''}`}
                  >
                    <span className="font-semibold text-base">{item.name}</span>: {item.quantity} {item.unit}
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
                <ShoppingBasket className="h-12 w-12 mx-auto text-primary/40 mb-4" />
              <p className="text-lg">Your shopping list is empty.</p>
              <p className="text-sm mt-1">Generate a list from your planned meals or plan some meals first.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
