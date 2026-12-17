import { expect, it } from 'vitest';

import { BUNDLED_CATALOG } from '@/data/catalog';
import { replacementTitle } from '@/lib/replacement-title';

it('distinguishes baked potatoes only when both variants are eligible', () => {
  const choices = BUNDLED_CATALOG.filter((recipe) => recipe.title === 'Microwave Baked Potato').map(
    (recipe) => ({ recipe })
  );
  const titles = choices.map(({ recipe }) => replacementTitle(recipe, choices));
  expect(titles.sort()).toEqual([
    'Microwave Baked Potato with butter',
    'Microwave Baked Potato with olive oil',
  ]);
  for (const choice of choices) {
    expect(replacementTitle(choice.recipe, [choice])).toBe('Microwave Baked Potato');
  }
});
