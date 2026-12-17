import { Icon, type IconName } from '@/components/ui/Icon';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  type ListRenderItemInfo,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native';

import { getIngredientPresentation, type IngredientCategory } from '@/data/ingredient-presentation';
import { lookupIngredient } from '@/data/catalog';
import type { IngredientId } from '@/engine/types';
import { selectionKeyboardProps } from '@/lib/selection-keyboard';
import { radius, space, touchTarget } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { Text } from './Text';

interface IngredientChecklistProps {
  ids: readonly IngredientId[];
  selectedIds: readonly IngredientId[];
  onToggle: (id: IngredientId) => void;
  emptyMessage: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
  header?: React.ReactNode;
  getRowInfo?: (id: IngredientId) => { category: string; details?: React.ReactNode };
  footer?: React.ReactNode;
}

const CATEGORY_SYMBOL: Readonly<Record<IngredientCategory, IconName>> = {
  produce: 'produce',
  protein: 'protein',
  dairy: 'dairy',
  'dry pantry': 'dry-pantry',
  seasoning: 'seasoning',
  ingredient: 'ingredient',
};

export function IngredientThumbnail({ id }: { id: IngredientId }) {
  const { color } = useTheme();
  const presentation = getIngredientPresentation(id);

  return (
    <View
      accessible={false}
      style={[styles.thumbnail, { backgroundColor: color.surfaceAlt, borderColor: color.border }]}
    >
      <Icon name={CATEGORY_SYMBOL[presentation.category]} size={24} color={color.textMuted} />
    </View>
  );
}

/** A shared, virtualized ingredient checklist for Pantry Starter and Pantry. */
export function IngredientChecklist({
  ids,
  selectedIds,
  onToggle,
  emptyMessage,
  disabled = false,
  style,
  contentContainerStyle,
  testID,
  header,
  getRowInfo,
  footer,
}: IngredientChecklistProps) {
  const { color } = useTheme();
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const renderItem = ({ item: id }: ListRenderItemInfo<IngredientId>) => {
    const entry = lookupIngredient(id);
    if (!entry) return null;
    const checked = selected.has(id);
    const info = getRowInfo?.(id);
    const focused = focusedId === id;

    const checkbox = (
      <Pressable
        accessible
        accessibilityRole="checkbox"
        accessibilityLabel={info ? `${entry.displayName}, ${info.category}` : entry.displayName}
        accessibilityHint={
          checked ? 'Double tap to remove from your pantry' : 'Double tap to add to your pantry'
        }
        accessibilityState={{ checked, disabled }}
        disabled={disabled}
        aria-checked={checked}
        onPress={() => onToggle(id)}
        {...selectionKeyboardProps(() => onToggle(id), disabled)}
        onFocus={() => setFocusedId(id)}
        onBlur={() => setFocusedId((current) => (current === id ? null : current))}
        style={({ pressed }) => [
          styles.row,
          {
            backgroundColor: checked ? color.surfaceAlt : color.surface,
            borderColor: focused ? color.accent : color.border,
            opacity: disabled ? 0.5 : pressed ? 0.84 : 1,
          },
        ]}
      >
        <IngredientThumbnail id={id} />
        <View style={styles.copy}>
          <Text variant="bodyStrong">{entry.displayName}</Text>
          <Text variant="caption" tone="muted">
            {info?.category ?? getIngredientPresentation(id).detail}
          </Text>
        </View>
        <View
          accessible={false}
          style={[
            styles.checkbox,
            {
              borderColor: checked ? color.accent : color.border,
              backgroundColor: checked ? color.accent : color.surface,
            },
          ]}
        >
          {checked ? <Icon name="check" size={18} color={color.accentText} /> : null}
        </View>
      </Pressable>
    );

    // Source links and other details must stay outside the pantry toggle target.
    return info?.details ? (
      <View>
        {checkbox}
        {info.details}
      </View>
    ) : (
      checkbox
    );
  };

  return (
    <FlatList
      testID={testID}
      data={[...ids]}
      renderItem={renderItem}
      keyExtractor={(id) => id}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        styles.list,
        ids.length === 0 && styles.emptyList,
        contentContainerStyle,
      ]}
      style={style}
      initialNumToRender={16}
      maxToRenderPerBatch={24}
      windowSize={7}
      ListHeaderComponent={header ? <View style={styles.headerContainer}>{header}</View> : null}
      ListEmptyComponent={
        <Text variant="caption" tone="muted">
          {emptyMessage}
        </Text>
      }
      ListFooterComponent={footer ? <View style={styles.footerContainer}>{footer}</View> : null}
    />
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm, paddingBottom: space.xl },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  headerContainer: { marginBottom: space.sm },
  footerContainer: {
    marginTop: space.sm,
    gap: space.sm,
  },
  row: {
    minHeight: touchTarget.standard,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.sm,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  thumbnail: {
    width: 44,
    height: 44,
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, gap: space.xs },
  checkbox: {
    width: touchTarget.standard,
    height: touchTarget.standard,
    borderWidth: 1,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
