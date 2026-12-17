import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { lookupIngredient } from '@/data/catalog';
import type { IngredientId } from '@/engine/types';
import { getPantryIngredientInfo } from '@/lib/pantry-nutrition';
import { space, touchTarget } from '@/theme/tokens';

type Nutrition = ReturnType<typeof getPantryIngredientInfo>['nutrition'];

export function getPantryRowInfo(id: IngredientId, showNutrition: boolean) {
  const { category, nutrition } = getPantryIngredientInfo(id);
  return {
    category,
    details: showNutrition ? (
      <PantryNutrition name={lookupIngredient(id)?.displayName ?? id} nutrition={nutrition} />
    ) : null,
  };
}

function PantryNutrition({ name, nutrition }: { name: string; nutrition: Nutrition }) {
  const [sourceError, setSourceError] = useState(false);

  if (!nutrition) {
    return (
      <Text style={styles.details} variant="caption" tone="muted">
        Calories and macros unavailable.
      </Text>
    );
  }

  const { basis, kcal, proteinG, carbsG, fatG, source, sourceUrl } = nutrition;
  const openSource = async () => {
    setSourceError(false);
    try {
      await Linking.openURL(sourceUrl);
    } catch {
      setSourceError(true);
    }
  };

  return (
    <View style={styles.details}>
      <Text variant="bodyStrong">
        {kcal} kcal · {basis}
      </Text>
      <View style={styles.macros}>
        <Text variant="caption">Protein {proteinG} g</Text>
        <Text variant="caption">Carbs {carbsG} g</Text>
        <Text variant="caption">Fat {fatG} g</Text>
      </View>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Nutrition source for ${name}, ${source}`}
        accessibilityHint="Opens the nutrition reference in your browser"
        onPress={openSource}
        style={styles.source}
      >
        <Text variant="caption" tone="accent" style={styles.link}>
          {source}
        </Text>
      </Pressable>
      {sourceError ? (
        <Text variant="caption" accessibilityLiveRegion="polite">
          Couldn’t open the source. Try again.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  details: {
    gap: space.xs,
    paddingHorizontal: space.sm,
    paddingTop: space.sm,
    paddingBottom: space.xs,
  },
  macros: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.md, rowGap: space.xs },
  source: {
    minHeight: touchTarget.standard,
    justifyContent: 'center',
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  link: { textDecorationLine: 'underline' },
});
