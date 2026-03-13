import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  Pressable,
} from 'react-native';
import { useDeadlineStore } from '../../stores/deadlineStore';
import { useDeadlines } from '../../hooks/useDeadlines';
import { useTheme } from '../../hooks/useTheme';
import { CATEGORY_LIST } from '../../constants/categories';
import { CategoryBadge } from '../../components/CategoryBadge';
import { DeadlineCard } from '../../components/DeadlineCard';
import { DeadlineCategory } from '../../types';

export default function CategoriesScreen() {
  const { colors } = useTheme();
  const { completeDeadline } = useDeadlines();
  const {
    selectedCategory,
    setSelectedCategory,
    getFilteredDeadlines,
    getCategoryCounts,
  } = useDeadlineStore();

  const filteredDeadlines = getFilteredDeadlines();
  const counts = getCategoryCounts();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Categories</Text>

      <View style={styles.categoryList}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[null, ...CATEGORY_LIST]}
          keyExtractor={(item) => item?.key || 'all'}
          contentContainerStyle={styles.categoryScroll}
          renderItem={({ item }) => {
            if (!item) {
              return (
                <Pressable onPress={() => setSelectedCategory(null)}>
                  <View
                    style={[
                      styles.allBadge,
                      {
                        backgroundColor: !selectedCategory
                          ? colors.primary
                          : colors.surfaceElevated,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: !selectedCategory ? '#fff' : colors.text,
                        fontWeight: '600',
                        fontSize: 13,
                      }}
                    >
                      All
                    </Text>
                  </View>
                </Pressable>
              );
            }
            return (
              <CategoryBadge
                category={item.key}
                count={counts[item.key]}
                selected={selectedCategory === item.key}
                onPress={() =>
                  setSelectedCategory(
                    selectedCategory === item.key ? null : item.key
                  )
                }
              />
            );
          }}
        />
      </View>

      <FlatList
        data={filteredDeadlines.sort(
          (a, b) =>
            new Date(a.deadline_date).getTime() -
            new Date(b.deadline_date).getTime()
        )}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DeadlineCard deadline={item} onComplete={completeDeadline} />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📂</Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {selectedCategory
                ? 'No deadlines in this category'
                : 'No active deadlines'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  categoryList: {
    marginBottom: 8,
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  allBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  list: {
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 15,
  },
});
