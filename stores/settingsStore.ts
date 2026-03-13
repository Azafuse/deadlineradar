import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsState {
  theme: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
  dailyDigest: boolean;
  digestTime: string;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setDailyDigest: (enabled: boolean) => void;
  setDigestTime: (time: string) => void;
  loadSettings: () => Promise<void>;
  saveSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  theme: 'system',
  notificationsEnabled: true,
  dailyDigest: true,
  digestTime: '08:00',

  setTheme: (theme) => {
    set({ theme });
    get().saveSettings();
  },

  setNotificationsEnabled: (enabled) => {
    set({ notificationsEnabled: enabled });
    get().saveSettings();
  },

  setDailyDigest: (enabled) => {
    set({ dailyDigest: enabled });
    get().saveSettings();
  },

  setDigestTime: (time) => {
    set({ digestTime: time });
    get().saveSettings();
  },

  loadSettings: async () => {
    try {
      const stored = await AsyncStorage.getItem('settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        set(parsed);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  },

  saveSettings: async () => {
    try {
      const { theme, notificationsEnabled, dailyDigest, digestTime } = get();
      await AsyncStorage.setItem(
        'settings',
        JSON.stringify({ theme, notificationsEnabled, dailyDigest, digestTime })
      );
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  },
}));
