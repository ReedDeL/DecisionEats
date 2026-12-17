import { ScrollView, StyleSheet, View } from 'react-native';

import { ActionButton } from '@/components/ui/ActionButton';
import { Chip } from '@/components/ui/Chip';
import type { IngredientId } from '@/engine/types';
import { getPantryIngredientInfo } from '@/lib/pantry-nutrition';
import { space } from '@/theme/tokens';

export function groupPantryIngredients(pantry: readonly IngredientId[]) {
  const groups = new Map<string, IngredientId[]>();
  for (const id of pantry) {
    const { category } = getPantryIngredientInfo(id);
    const group = groups.get(category);
    if (group) group.push(id);
    else groups.set(category, [id]);
  }
  return groups;
}

type PantryFiltersProps = {
  groups: ReadonlyMap<string, readonly IngredientId[]> | null;
  category: string | null;
  onSelect: (category: string | null) => void;
  showNutrition: boolean;
  onToggleNutrition: () => void;
  desktop: boolean;
};

export function PantryFilters({
  groups,
  category,
  onSelect,
  showNutrition,
  onToggleNutrition,
  desktop,
}: PantryFiltersProps) {
  const nutrition = (
    <ActionButton
      icon="meal"
      label={showNutrition ? 'Hide nutrition' : 'Show nutrition'}
      accessibilityHint="Toggles calories, protein, carbs and fat for each ingredient"
      onPress={onToggleNutrition}
    />
  );
  const filters =
    groups && groups.size > 0 ? (
      <>
        <Chip
          label="All"
          selected={category === null}
          accessibilityLabel={category === null ? 'All ingredients, selected' : 'All ingredients'}
          accessibilityHint="Shows checked ingredients and suggestions"
          onPress={() => onSelect(null)}
        />
        {[...groups]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([name, ids]) => {
            const count = ids.length;
            const selected = category === name;
            return (
              <Chip
                key={name}
                label={`${name} (${count})`}
                selected={selected}
                accessibilityLabel={`${name}, ${count} checked${selected ? ', selected' : ''}`}
                accessibilityHint={
                  selected
                    ? 'Clears the category filter'
                    : 'Only shows checked ingredients in this category'
                }
                onPress={() => onSelect(selected ? null : name)}
              />
            );
          })}
      </>
    ) : null;

  return desktop ? (
    <View style={[styles.row, styles.wrap]}>
      {nutrition}
      {filters}
    </View>
  ) : (
    <View style={styles.stack}>
      <View style={styles.row}>{nutrition}</View>
      {filters && (
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.row}
        >
          {filters}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  wrap: { flexWrap: 'wrap' },
});
