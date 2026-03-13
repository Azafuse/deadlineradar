import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Deadline } from '../types';
import { CATEGORIES } from '../constants/categories';
import { CategoryBadge } from './CategoryBadge';
import { CountdownTimer } from './CountdownTimer';
import { useTheme } from '../hooks/useTheme';

interface Props {
  deadline: Deadline;
  onComplete?: (id: string) => void;
}

export function DeadlineCard({ deadline, onComplete }: Props) {
  const router = useRouter();
  const { colors } = useTheme();
  const category = CATEGORIES[deadline.category];

  const urgencyColors = {
    high: colors.error,
    medium: colors.warning,
    low: colors.success,
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <Pressable
      onPress={() => router.push(`/deadline/${deadline.id}`)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          shadowColor: colors.cardShadow,
          borderLeftColor: urgencyColors[deadline.urgency],
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.emoji}>{category.emoji}</Text>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {deadline.title}
          </Text>
        </View>
        <CountdownTimer targetDate={deadline.deadline_date} />
      </View>

      <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
        {deadline.description}
      </Text>

      <View style={styles.footer}>
        <CategoryBadge category={deadline.category} size="small" />
        <Text style={[styles.date, { color: colors.textMuted }]}>
          {formatDate(deadline.deadline_date)}
        </Text>
      </View>

      {deadline.action_required && (
        <View style={[styles.actionRow, { backgroundColor: colors.surfaceElevated }]}>
          <Text style={[styles.actionLabel, { color: colors.textMuted }]}>Action:</Text>
          <Text style={[styles.actionText, { color: colors.text }]} numberOfLines={1}>
            {deadline.action_required}
          </Text>
        </View>
      )}

      {onComplete && (
        <Pressable
          onPress={() => onComplete(deadline.id)}
          style={[styles.completeBtn, { backgroundColor: colors.success }]}
        >
          <Text style={styles.completeBtnText}>Done</Text>
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderLeftWidth: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
    gap: 8,
  },
  emoji: {
    fontSize: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    padding: 8,
    borderRadius: 8,
    gap: 6,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionText: {
    fontSize: 12,
    flex: 1,
  },
  completeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  completeBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
});
