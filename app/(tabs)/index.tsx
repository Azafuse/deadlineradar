import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { useDeadlines } from '../../hooks/useDeadlines';
import { useScan } from '../../hooks/useScan';
import { useDeadlineStore } from '../../stores/deadlineStore';
import { useAuthStore } from '../../stores/authStore';
import { useTheme } from '../../hooks/useTheme';
import { DeadlineCard } from '../../components/DeadlineCard';
import { ScanButton } from '../../components/ScanButton';
import { Deadline } from '../../types';

export default function DashboardScreen() {
  const { colors } = useTheme();
  const { deadlines, isLoading, isRefetching, refetch, completeDeadline } =
    useDeadlines();
  const { scan, isScanning } = useScan();
  const user = useAuthStore((s) => s.user);
  const getUpcomingDeadlines = useDeadlineStore((s) => s.getUpcomingDeadlines);

  const upcoming = getUpcomingDeadlines();
  const pendingDeadlines = deadlines.filter((d) => d.status === 'pending');

  const handleScan = () => {
    scan('default');
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.greeting}>
        <Text style={[styles.greetingText, { color: colors.textSecondary }]}>
          Welcome back
        </Text>
        <Text style={[styles.userName, { color: colors.text }]}>
          {user?.email?.split('@')[0] || 'User'}
        </Text>
      </View>

      {upcoming.length > 0 && (
        <View
          style={[styles.urgentBanner, { backgroundColor: colors.error + '15' }]}
        >
          <Text style={[styles.urgentText, { color: colors.error }]}>
            {upcoming.length} deadline{upcoming.length > 1 ? 's' : ''} this week
          </Text>
        </View>
      )}

      <View style={styles.statsRow}>
        <StatBox
          label="Active"
          value={pendingDeadlines.length}
          color={colors.primary}
          bgColor={colors.surfaceElevated}
          textColor={colors.text}
          subColor={colors.textSecondary}
        />
        <StatBox
          label="This Week"
          value={upcoming.length}
          color={colors.warning}
          bgColor={colors.surfaceElevated}
          textColor={colors.text}
          subColor={colors.textSecondary}
        />
        <StatBox
          label="Completed"
          value={deadlines.filter((d) => d.status === 'completed').length}
          color={colors.success}
          bgColor={colors.surfaceElevated}
          textColor={colors.text}
          subColor={colors.textSecondary}
        />
      </View>

      <ScanButton onPress={handleScan} isScanning={isScanning} />

      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Upcoming Deadlines
      </Text>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>📭</Text>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        No deadlines yet
      </Text>
      <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
        Scan your emails to find upcoming deadlines
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={pendingDeadlines.sort(
          (a, b) =>
            new Date(a.deadline_date).getTime() -
            new Date(b.deadline_date).getTime()
        )}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DeadlineCard deadline={item} onComplete={completeDeadline} />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
      />
    </SafeAreaView>
  );
}

function StatBox({
  label,
  value,
  color,
  bgColor,
  textColor,
  subColor,
}: {
  label: string;
  value: number;
  color: string;
  bgColor: string;
  textColor: string;
  subColor: string;
}) {
  return (
    <View style={[statStyles.box, { backgroundColor: bgColor }]}>
      <Text style={[statStyles.value, { color }]}>{value}</Text>
      <Text style={[statStyles.label, { color: subColor }]}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  box: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  value: {
    fontSize: 28,
    fontWeight: '800',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    paddingBottom: 100,
  },
  header: {
    paddingTop: 16,
    paddingBottom: 8,
    gap: 16,
  },
  greeting: {
    paddingHorizontal: 16,
  },
  greetingText: {
    fontSize: 14,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
  },
  urgentBanner: {
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  urgentText: {
    fontWeight: '700',
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});
