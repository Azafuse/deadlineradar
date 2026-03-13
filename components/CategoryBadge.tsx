import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { CATEGORIES } from '../constants/categories';
import { DeadlineCategory } from '../types';

interface Props {
  category: DeadlineCategory;
  count?: number;
  selected?: boolean;
  onPress?: () => void;
  size?: 'small' | 'medium';
}

export function CategoryBadge({ category, count, selected, onPress, size = 'medium' }: Props) {
  const config = CATEGORIES[category];
  const isSmall = size === 'small';

  return (
    <Pressable onPress={onPress} disabled={!onPress}>
      <View
        style={[
          styles.badge,
          {
            backgroundColor: selected ? config.color : config.lightColor,
            paddingHorizontal: isSmall ? 8 : 12,
            paddingVertical: isSmall ? 4 : 6,
          },
        ]}
      >
        <Text style={[styles.emoji, isSmall && styles.emojiSmall]}>
          {config.emoji}
        </Text>
        <Text
          style={[
            styles.label,
            { color: selected ? '#fff' : config.color },
            isSmall && styles.labelSmall,
          ]}
        >
          {config.label}
        </Text>
        {count !== undefined && count > 0 && (
          <View
            style={[
              styles.countBadge,
              { backgroundColor: selected ? '#fff' : config.color },
            ]}
          >
            <Text
              style={[
                styles.countText,
                { color: selected ? config.color : '#fff' },
              ]}
            >
              {count}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    gap: 4,
  },
  emoji: {
    fontSize: 14,
  },
  emojiSmall: {
    fontSize: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  labelSmall: {
    fontSize: 11,
  },
  countBadge: {
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginLeft: 2,
  },
  countText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
