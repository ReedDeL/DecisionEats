import foods from '@/data/pantry-nutrition.json';
import { getPantryCategory } from '@/lib/pantry-category';

type Food = (typeof foods)[number];

// Each reference is for one specific food as prepared, per 100 g of edible portion.
// Pantry membership says nothing about how much was bought, cooked or eaten.
const byIngredient = new Map<string, Food>();
for (const food of foods) {
  for (const id of food.ids) byIngredient.set(id, food);
}

export function getPantryIngredientInfo(id: string) {
  const food = byIngredient.get(id);
  const category = getPantryCategory(id);
  if (!food) return { category, nutrition: null };

  const { kcal, proteinG, carbsG, fatG, description, fdcId } = food;
  return {
    category,
    nutrition: {
      kcal,
      proteinG,
      carbsG,
      fatG,
      basis: 'Per 100 g · ' + description,
      source: 'USDA FoodData Central · ' + fdcId,
      sourceUrl: 'https://fdc.nal.usda.gov/food-details/' + fdcId + '/nutrients',
    },
  };
}
