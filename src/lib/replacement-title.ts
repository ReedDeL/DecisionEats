import { lookupIngredient } from '@/data/catalog';
import type { Recipe } from '@/engine/types';

/** Compare all eligible choices so expanding the list never renames a visible card. */
export function replacementTitle(recipe: Recipe, choices: readonly { recipe: Recipe }[]): string {
  const others = choices.filter(
    (item) => item.recipe.title === recipe.title && item.recipe.id !== recipe.id
  );
  if (!others.length) return recipe.title;

  const unique = recipe.ingredients.find(
    ({ id }) => !others.some((item) => item.recipe.ingredients.some((other) => other.id === id))
  );
  if (!unique) return recipe.title;
  const name = lookupIngredient(unique.id)?.displayName ?? unique.id.replaceAll('_', ' ');
  return `${recipe.title} with ${name}`;
}
