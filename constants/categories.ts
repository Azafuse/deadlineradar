import { DeadlineCategory } from '../types';

export interface CategoryConfig {
  key: DeadlineCategory;
  label: string;
  emoji: string;
  color: string;
  lightColor: string;
}

export const CATEGORIES: Record<DeadlineCategory, CategoryConfig> = {
  finance: {
    key: 'finance',
    label: 'Finance',
    emoji: '\uD83D\uDCB0',
    color: '#f39c12',
    lightColor: '#fef9e7',
  },
  application: {
    key: 'application',
    label: 'Application',
    emoji: '\uD83D\uDCDD',
    color: '#3498db',
    lightColor: '#ebf5fb',
  },
  health: {
    key: 'health',
    label: 'Health',
    emoji: '\uD83C\uDFE5',
    color: '#e74c3c',
    lightColor: '#fdedec',
  },
  legal: {
    key: 'legal',
    label: 'Legal',
    emoji: '\u2696\uFE0F',
    color: '#8e44ad',
    lightColor: '#f4ecf7',
  },
  subscription: {
    key: 'subscription',
    label: 'Subscription',
    emoji: '\uD83D\uDD04',
    color: '#1abc9c',
    lightColor: '#e8f8f5',
  },
  education: {
    key: 'education',
    label: 'Education',
    emoji: '\uD83C\uDF93',
    color: '#2ecc71',
    lightColor: '#eafaf1',
  },
  shopping: {
    key: 'shopping',
    label: 'Shopping',
    emoji: '\uD83D\uDED2',
    color: '#e67e22',
    lightColor: '#fdf2e9',
  },
  travel: {
    key: 'travel',
    label: 'Travel',
    emoji: '\u2708\uFE0F',
    color: '#2980b9',
    lightColor: '#d6eaf8',
  },
  other: {
    key: 'other',
    label: 'Other',
    emoji: '\uD83D\uDCCC',
    color: '#95a5a6',
    lightColor: '#f2f3f4',
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);
