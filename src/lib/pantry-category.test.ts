import { describe, expect, it } from 'vitest';

import { INGREDIENT_VOCABULARY } from '@/data/catalog';
import { getIngredientPresentation } from '@/data/ingredient-presentation';
import { getPantryCategory, PANTRY_CATEGORIES } from '@/lib/pantry-category';

describe('Pantry categories', () => {
  it('assigns each known ID exactly once without inventing any IDs', () => {
    const known = INGREDIENT_VOCABULARY.map(({ id }) => id);
    const assigned = Object.values(PANTRY_CATEGORIES).flat();
    expect(new Set(assigned).size).toBe(assigned.length);
    expect(assigned.sort()).toEqual(known.sort());
    for (const [category, ids] of Object.entries(PANTRY_CATEGORIES)) {
      expect(category).not.toBe('Other');
      expect(ids).toEqual([...ids].sort());
      expect(ids.every((id) => getPantryCategory(id) === category)).toBe(true);
    }
  });

  it('keeps the existing starter categories while splitting broad produce and dry pantry groups', () => {
    const shelves = {
      dairy: ['Dairy'],
      seasoning: ['Herbs & spices'],
      protein: ['Meat & eggs'],
      produce: ['Fruit', 'Vegetables'],
      'dry pantry': [
        'Grains & pasta',
        'Bread & wraps',
        'Oils, fats & vinegar',
        'Baking & sweeteners',
      ],
    };

    for (const { id } of INGREDIENT_VOCABULARY) {
      const { category } = getIngredientPresentation(id);
      if (category !== 'ingredient') expect(shelves[category]).toContain(getPantryCategory(id));
    }
  });

  it('distinguishes similar names by their exact ingredient IDs', () => {
    expect(getPantryCategory('egg')).toBe('Meat & eggs');
    expect(getPantryCategory('eggplant')).toBe('Vegetables');
    expect(getPantryCategory('egg_noodles')).toBe('Grains & pasta');
    expect(getPantryCategory('beef_tomatoes')).toBe('Vegetables');
    expect(getPantryCategory('almond_milk')).toBe('Plant milks');
    expect(getPantryCategory('milk')).toBe('Dairy');
  });

  it.each(['', 'new_egg', 'almond_milk_extra', '__proto__', 'constructor'])(
    'returns Other for unknown ID "%s"',
    (id) => {
      expect(getPantryCategory(id)).toBe('Other');
    }
  );
});
