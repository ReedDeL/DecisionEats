import { describe, expect, it } from 'vitest';

import { lookupIngredient, STAPLE_INGREDIENT_IDS } from '@/data/catalog';
import foods from '@/data/pantry-nutrition.json';
import { getPantryIngredientInfo } from '@/lib/pantry-nutrition';

describe('ingredient reference nutrition', () => {
  it('has one documented food per supported ingredient, including every staple', () => {
    const ids = new Set<string>();
    for (const food of foods) {
      expect(food.description.trim()).not.toBe('');
      expect(food.ids.length).toBeGreaterThan(0);
      expect(food.fdcId).toBeGreaterThan(0);
      for (const id of food.ids) {
        expect(ids.has(id)).toBe(false);
        ids.add(id);
        expect(lookupIngredient(id)).toBeDefined();
        const { nutrition } = getPantryIngredientInfo(id);
        expect(nutrition?.basis).toContain('Per 100 g');
        expect(nutrition?.sourceUrl).toContain('/' + food.fdcId + '/nutrients');
      }
      for (const amount of [food.kcal, food.proteinG, food.carbsG, food.fatG]) {
        expect(Number.isFinite(amount) && amount >= 0).toBe(true);
      }
      expect(Math.max(food.proteinG, food.carbsG, food.fatG)).toBeLessThanOrEqual(100);
    }
    expect(ids.size).toBeGreaterThanOrEqual(342);
    for (const id of STAPLE_INGREDIENT_IDS) expect(ids.has(id)).toBe(true);
  });

  it('keeps preparations, serving bases and source values distinct', () => {
    const raw = getPantryIngredientInfo('rice').nutrition;
    const cooked = getPantryIngredientInfo('cooked_rice').nutrition;
    expect(raw?.basis).toContain('raw');
    expect(raw?.kcal).toBe(370);
    expect(cooked?.basis).toContain('cooked');
    expect(cooked?.kcal).toBe(130);
    expect(getPantryIngredientInfo('egg').nutrition).toMatchObject({
      kcal: 143,
      proteinG: 12.56,
      carbsG: 0.72,
      fatG: 9.51,
    });
    expect(getPantryIngredientInfo('egg')).toEqual(getPantryIngredientInfo('eggs'));
  });

  it('preserves USDA zeros, and leaves unknowns, generic products and lookalikes unavailable', () => {
    expect(getPantryIngredientInfo('water').nutrition?.kcal).toBe(0);
    for (const id of ['sauce', 'rice_vinegar', 'constructor', 'unknown']) {
      expect(getPantryIngredientInfo(id).nutrition).toBeNull();
    }
  });
});
