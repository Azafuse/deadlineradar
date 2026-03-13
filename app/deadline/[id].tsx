import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDeadlines } from '../../hooks/useDeadlines';
import { useDeadlineStore } from '../../stores/deadlineStore';
import { useTheme } from '../../hooks/useTheme';
import { CATEGORIES } from '../../constants/categories';
import { CategoryBadge } from '../../components/CategoryBadge';
import { CountdownTimer } from '../../components/CountdownTimer';

export default function DeadlineDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const { completeDeadline, deleteDeadline, snoozeDeadline } = useDeadlines();
  const deadline = useDeadlineStore((s) =>
    s.deadlines.find((d) => d.id === id)
  );

  if (!deadline) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.textSecondary }]}>
          Deadline not found
        </Text>
      </View>
    );
  }

  const category = CATEGORIES[deadline.category];
  const urgencyColors = {
    high: colors.error,
    medium: colors.warning,
    low: colors.success,
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('tr-TR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleComplete = () => {
    Alert.alert('Mark Complete', 'Mark this deadline as completed?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Complete',
        onPress: () => {
          completeDeadline(deadline.id);
          router.back();
        },
      },
    ]);
  };

  const handleDelete = () => {
    Alert.alert('Delete Deadline', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteDeadline(deadline.id);
          router.back();
        },
      },
    ]);
  };

  const handleSnooze = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    snoozeDeadline({ id: deadline.id, until: tomorrow.toISOString() });
    Alert.alert('Snoozed', 'Snoozed until tomorrow at 9:00 AM');
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.emoji}>{category.emoji}</Text>
        <Text style={[styles.title, { color: colors.text }]}>
          {deadline.title}
        </Text>
        <CategoryBadge category={deadline.category} />
      </View>

      {/* Countdown */}
      <View
        style={[styles.countdownCard, { backgroundColor: colors.surface }]}
      >
        <CountdownTimer
          targetDate={deadline.deadline_date}
          style={{ fontSize: 24 }}
        />
        <Text style={[styles.deadlineDate, { color: colors.textSecondary }]}>
          {formatDate(deadline.deadline_date)}
        </Text>
      </View>

      {/* Urgency */}
      <View style={styles.infoRow}>
        <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
          Urgency
        </Text>
        <View
          style={[
            styles.urgencyBadge,
            { backgroundColor: urgencyColors[deadline.urgency] + '20' },
          ]}
        >
          <View
            style={[
              styles.urgencyDot,
              { backgroundColor: urgencyColors[deadline.urgency] },
            ]}
          />
          <Text
            style={[
              styles.urgencyText,
              { color: urgencyColors[deadline.urgency] },
            ]}
          >
            {deadline.urgency.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Description */}
      {deadline.description && (
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            Description
          </Text>
          <Text style={[styles.sectionText, { color: colors.text }]}>
            {deadline.description}
          </Text>
        </View>
      )}

      {/* Action Required */}
      {deadline.action_required && (
        <View
          style={[
            styles.section,
            {
              backgroundColor: colors.primary + '10',
              borderLeftWidth: 3,
              borderLeftColor: colors.primary,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>
            Action Required
          </Text>
          <Text style={[styles.sectionText, { color: colors.text }]}>
            {deadline.action_required}
          </Text>
        </View>
      )}

      {/* Source */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
          Source Email
        </Text>
        <Text style={[styles.sourceFrom, { color: colors.text }]}>
          {deadline.source_email_from}
        </Text>
        <Text style={[styles.sourceSubject, { color: colors.textSecondary }]}>
          {deadline.source_email_subject}
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        {deadline.status === 'pending' && (
          <>
            <Pressable
              onPress={handleComplete}
              style={[styles.actionBtn, { backgroundColor: colors.success }]}
            >
              <Text style={styles.actionBtnText}>Mark Complete</Text>
            </Pressable>
            <Pressable
              onPress={handleSnooze}
              style={[styles.actionBtn, { backgroundColor: colors.warning }]}
            >
              <Text style={styles.actionBtnText}>Snooze 1 Day</Text>
            </Pressable>
          </>
        )}
        <Pressable
          onPress={handleDelete}
          style={[styles.actionBtn, { backgroundColor: colors.error }]}
        >
          <Text style={styles.actionBtnText}>Delete</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  notFound: {
    textAlign: 'center',
    marginTop: 100,
    fontSize: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    gap: 8,
  },
  emoji: {
    fontSize: 48,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  countdownCard: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  deadlineDate: {
    fontSize: 14,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  urgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  urgencyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  urgencyText: {
    fontSize: 12,
    fontWeight: '700',
  },
  section: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  sectionText: {
    fontSize: 15,
    lineHeight: 22,
  },
  sourceFrom: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  sourceSubject: {
    fontSize: 13,
  },
  actions: {
    gap: 10,
    marginTop: 16,
  },
  actionBtn: {
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
