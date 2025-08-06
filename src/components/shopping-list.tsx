'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Zap } from 'lucide-react';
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
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold font-headline">Your Smart Shopping List</h2>
        <p className="text-muted-foreground">
          Generated from your uneaten planned meals. Click the button to update.
        </p>
      </div>
      <Card>
        <CardHeader>
          <Button onClick={onGenerate} disabled={isGenerating}>
            {isGenerating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Zap className="mr-2 h-4 w-4" />
            )}
            Generate Shopping List
          </Button>
        </CardHeader>
        <CardContent>
          {shoppingList.length > 0 ? (
            <ul className="space-y-2">
              {shoppingList.map((item, index) => (
                <li key={index} className="flex items-center gap-3 p-3 rounded-md bg-background hover:bg-background/80">
                  <Checkbox
                    id={`item-${index}`}
                    checked={checkedItems.has(item.name)}
                    onCheckedChange={() => handleCheckChange(item.name)}
                  />
                  <label
                    htmlFor={`item-${index}`}
                    className={`flex-1 ${checkedItems.has(item.name) ? 'line-through text-muted-foreground' : ''}`}
                  >
                    <span className="font-semibold">{item.name}</span>: {item.quantity} {item.unit}
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>Your shopping list is empty.</p>
              <p className="text-sm">Generate a list from your planned meals or plan some meals first.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
