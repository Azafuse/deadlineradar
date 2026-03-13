import { create } from 'zustand';
import { Deadline, DeadlineCategory } from '../types';

interface DeadlineState {
  deadlines: Deadline[];
  selectedCategory: DeadlineCategory | null;
  isScanning: boolean;
  lastScanAt: string | null;
  setDeadlines: (deadlines: Deadline[]) => void;
  setSelectedCategory: (category: DeadlineCategory | null) => void;
  setIsScanning: (value: boolean) => void;
  setLastScanAt: (date: string | null) => void;
  getFilteredDeadlines: () => Deadline[];
  getUpcomingDeadlines: () => Deadline[];
  getDeadlinesByCategory: (category: DeadlineCategory) => Deadline[];
  getCategoryCounts: () => Record<DeadlineCategory, number>;
}

export const useDeadlineStore = create<DeadlineState>((set, get) => ({
  deadlines: [],
  selectedCategory: null,
  isScanning: false,
  lastScanAt: null,

  setDeadlines: (deadlines) => set({ deadlines }),

  setSelectedCategory: (category) => set({ selectedCategory: category }),

  setIsScanning: (value) => set({ isScanning: value }),

  setLastScanAt: (date) => set({ lastScanAt: date }),

  getFilteredDeadlines: () => {
    const { deadlines, selectedCategory } = get();
    const pending = deadlines.filter((d) => d.status === 'pending');
    if (!selectedCategory) return pending;
    return pending.filter((d) => d.category === selectedCategory);
  },

  getUpcomingDeadlines: () => {
    const { deadlines } = get();
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return deadlines
      .filter(
        (d) =>
          d.status === 'pending' &&
          new Date(d.deadline_date) >= now &&
          new Date(d.deadline_date) <= weekFromNow
      )
      .sort(
        (a, b) =>
          new Date(a.deadline_date).getTime() - new Date(b.deadline_date).getTime()
      );
  },

  getDeadlinesByCategory: (category) => {
    return get().deadlines.filter(
      (d) => d.category === category && d.status === 'pending'
    );
  },

  getCategoryCounts: () => {
    const counts = {} as Record<DeadlineCategory, number>;
    const categories: DeadlineCategory[] = [
      'finance', 'application', 'health', 'legal',
      'subscription', 'education', 'shopping', 'travel', 'other',
    ];
    categories.forEach((cat) => {
      counts[cat] = get().deadlines.filter(
        (d) => d.category === cat && d.status === 'pending'
      ).length;
    });
    return counts;
  },
}));
