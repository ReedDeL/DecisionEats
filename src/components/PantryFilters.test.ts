import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { groupPantryIngredients, PantryFilters } from '@/components/PantryFilters';
import { getPantryRowInfo } from '@/components/PantryNutrition';
import { IngredientChecklist } from '@/components/ui/IngredientChecklist';

vi.mock('@/components/ui/Icon', () => ({ Icon: () => null }));
vi.mock('@/lib/pantry-nutrition', () => ({
  getPantryIngredientInfo: (id: string) =>
    id === 'rice'
      ? {
          category: 'Grains',
          nutrition: {
            basis: 'Per 100 g, cooked',
            kcal: 130,
            proteinG: 2.7,
            carbsG: 28.2,
            fatG: 0.3,
            source: 'Example food data',
            sourceUrl: 'https://example.org/rice',
          },
        }
      : { category: 'Produce', nutrition: null },
}));

const checked = ['onion', 'rice', 'garlic'];
const groups = groupPantryIngredients(checked);

function renderChecklist(showNutrition: boolean) {
  return renderToStaticMarkup(
    createElement(IngredientChecklist, {
      ids: ['rice', 'onion'],
      selectedIds: ['rice'],
      onToggle: () => undefined,
      emptyMessage: 'Empty pantry',
      disabled: true,
      header: createElement(PantryFilters, {
        groups: groupPantryIngredients(['rice']),
        category: null,
        onSelect: () => undefined,
        showNutrition,
        onToggleNutrition: () => undefined,
        desktop: false,
      }),
      getRowInfo: (id) => getPantryRowInfo(id, showNutrition),
    })
  );
}

describe('Pantry categories and nutrition', () => {
  it('keeps the order of checked ingredients within each category, including unknown nutrition', () => {
    expect(groups.get('Produce')).toEqual(['onion', 'garlic']);
    expect(groups.get('Grains')).toEqual(['rice']);
    expect(groupPantryIngredients([]).size).toBe(0);
  });

  it('shows counts for checked categories and marks the selected filter', () => {
    const markup = renderToStaticMarkup(
      createElement(PantryFilters, {
        groups,
        category: 'Produce',
        onSelect: () => undefined,
        showNutrition: false,
        onToggleNutrition: () => undefined,
        desktop: true,
      })
    );
    expect(markup).toContain('aria-label="All ingredients"');
    expect(markup).toContain('aria-label="Grains, 1 checked"');
    expect(markup).toContain('aria-label="Produce, 2 checked, selected"');
  });

  it('keeps suggestions out of category counts and nutrition collapsed by default', () => {
    const markup = renderChecklist(false);
    expect(markup).toContain('Show nutrition');
    expect(markup).toContain('aria-label="rice, Grains"');
    expect(markup).toContain('aria-label="onion, Produce"');
    expect(markup).not.toContain('Produce, 1 checked');
    expect(markup).not.toContain('kcal');
    expect(markup).not.toContain('Example food data');
  });

  it('shows the source, exact basis and macros without inventing missing data or unlocking edits', () => {
    const markup = renderChecklist(true);
    expect(markup).toContain('Hide nutrition');
    expect(markup).toContain('130 kcal');
    expect(markup).toContain('Per 100 g, cooked');
    expect(markup).toContain('Protein 2.7 g');
    expect(markup).toContain('Carbs 28.2 g');
    expect(markup).toContain('Fat 0.3 g');
    expect(markup).toContain('role="link"');
    expect(markup).toContain('Nutrition source for rice, Example food data');
    expect(markup).toContain('Calories and macros unavailable.');
    expect(markup.match(/kcal/g)).toHaveLength(1);
    expect(markup.match(/aria-disabled="true"/g)).toHaveLength(2);
    expect(markup).toContain('aria-checked="true"');
    expect(markup).toContain('aria-checked="false"');
  });
});
