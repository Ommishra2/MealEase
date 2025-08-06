'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const bmiSchema = z.object({
  height: z.coerce.number().positive("Height must be positive."),
  weight: z.coerce.number().positive("Weight must be positive."),
  age: z.coerce.number().positive("Age must be positive.").int(),
  gender: z.enum(['male', 'female']),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'veryActive']),
});

type BmiFormValues = z.infer<typeof bmiSchema>;

type BmiCalculatorProps = {
    onBmiCalculated: (goals: {
        calories: {maintenance: number, cutting: number, bulking: number},
        protein: {maintenance: number, cutting: number, bulking: number},
    }) => void;
}

export function BmiCalculator({ onBmiCalculated }: BmiCalculatorProps) {
  const [bmiResult, setBmiResult] = useState<{ bmi: number; category: string } | null>(null);

  const form = useForm<BmiFormValues>({
    resolver: zodResolver(bmiSchema),
    defaultValues: { height: '' as any, weight: '' as any, age: '' as any, gender: 'male', activityLevel: 'moderate' },
  });

  const onSubmit = (data: BmiFormValues) => {
    const heightInMeters = data.height / 100;
    const bmi = data.weight / (heightInMeters * heightInMeters);
    
    let category = '';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi < 24.9) category = 'Normal weight';
    else if (bmi < 29.9) category = 'Overweight';
    else category = 'Obesity';

    setBmiResult({ bmi, category });

    // BMR Calculation (Mifflin-St Jeor Equation)
    let bmr;
    if (data.gender === 'male') {
      bmr = 10 * data.weight + 6.25 * data.height - 5 * data.age + 5;
    } else {
      bmr = 10 * data.weight + 6.25 * data.height - 5 * data.age - 161;
    }

    const activityMultipliers = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        veryActive: 1.9,
    };

    const maintenanceCalories = bmr * activityMultipliers[data.activityLevel];
    const cuttingCalories = maintenanceCalories - 500;
    const bulkingCalories = maintenanceCalories + 500;
    
    // Protein Calculation (e.g., 1.6g/kg for cut/maintain, 2.0g/kg for bulk)
    const proteinMaintenance = data.weight * 1.6;
    const proteinCutting = data.weight * 1.6;
    const proteinBulking = data.weight * 2.0;

    onBmiCalculated({
        calories: {
            maintenance: maintenanceCalories,
            cutting: cuttingCalories,
            bulking: bulkingCalories,
        },
        protein: {
            maintenance: proteinMaintenance,
            cutting: proteinCutting,
            bulking: proteinBulking,
        }
    });
  };

  return (
    <Card className="rounded-xl shadow-lg">
      <CardHeader>
        <CardTitle className="text-center font-headline text-lg text-primary">BMI & Calorie Calculator</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="height" render={({ field }) => (<FormItem><FormLabel>Height (cm)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="weight" render={({ field }) => (<FormItem><FormLabel>Weight (kg)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="age" render={({ field }) => (<FormItem><FormLabel>Age</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
            </div>
            
            <FormField control={form.control} name="gender" render={({ field }) => (
                <FormItem className="space-y-2"><FormLabel>Gender</FormLabel>
                <FormControl>
                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4">
                        <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="male" id="male" /></FormControl><FormLabel htmlFor="male" className="font-normal">Male</FormLabel></FormItem>
                        <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="female" id="female" /></FormControl><FormLabel htmlFor="female" className="font-normal">Female</FormLabel></FormItem>
                    </RadioGroup>
                </FormControl>
                <FormMessage />
                </FormItem>
            )} />

            <FormField control={form.control} name="activityLevel" render={({ field }) => (
                <FormItem><FormLabel>Activity Level</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select activity level" /></SelectTrigger></FormControl>
                    <SelectContent>
                        <SelectItem value="sedentary">Sedentary (little or no exercise)</SelectItem>
                        <SelectItem value="light">Lightly active (light exercise/sports 1-3 days/week)</SelectItem>
                        <SelectItem value="moderate">Moderately active (moderate exercise/sports 3-5 days/week)</SelectItem>
                        <SelectItem value="active">Very active (hard exercise/sports 6-7 days a week)</SelectItem>
                        <SelectItem value="veryActive">Extra active (very hard exercise/sports & physical job)</SelectItem>
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )} />

            <Button type="submit" className="w-full">Calculate</Button>
          </form>
        </Form>
      </CardContent>
      {bmiResult && (
        <CardFooter className="flex-col items-start gap-2 p-4 border-t">
          <h4 className="font-semibold">Your BMI: <span className="text-primary font-bold">{bmiResult.bmi.toFixed(1)}</span></h4>
          <p>Category: <span className="font-semibold">{bmiResult.category}</span></p>
        </CardFooter>
      )}
    </Card>
  );
}
