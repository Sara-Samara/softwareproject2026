// ── API ───────────────────────────────────────────────────────────────────────

import { Platform } from "react-native";

export const API_BASE_URL =
  Platform.select({
    ios: "http://192.168.131.124:5000",
    android: "http://192.168.131.124:5000",
    web: "http://localhost:5000",
  })!;

// ── Colors (matches web app design) ──────────────────────────────────────────
export const COLORS = {
  // Purple gradient (gallery)
  gallery: {
    50: '#f5f3ff',
    100: '#ede9fe',
    200: '#ddd6fe',
    300: '#c4b5fd',
    400: '#a78bfa',
    500: '#8b5cf6',
    600: '#7c3aed',
    700: '#6d28d9',
    800: '#5b21b6',
    900: '#4c1d95',
  },
  // Stone (neutral)
  stone: {
    50: '#fafaf9',
    100: '#f5f5f4',
    200: '#e7e5e4',
    300: '#d6d3d1',
    400: '#a8a29e',
    500: '#78716c',
    600: '#57534e',
    700: '#44403c',
    800: '#292524',
    900: '#1c1917',
  },
  // Background
  background: '#0f0f1a',
  surface: '#1a1a2e',
  surfaceLight: '#16213e',
  // Gold accent
  gold: '#c8aa6a',
  // Status
  success: '#22c55e',
  error: '#ef4444',
  warning: '#f59e0b',
};

// ── Gradients ─────────────────────────────────────────────────────────────────
export const GRADIENTS = {
  primary: ['#8b5cf6', '#7c3aed'],
  hero: ['#0f0f1a', '#1a1a2e', '#0f0f1a'],
  card: ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)'],
  purple: ['#8b5cf6', '#6d28d9'],
};

// ── Spacing ───────────────────────────────────────────────────────────────────
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
};

// ── Typography ────────────────────────────────────────────────────────────────
export const FONT_SIZES = {
  xs: 10,
  sm: 12,
  base: 14,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
};

// ── Border Radius ─────────────────────────────────────────────────────────────
export const RADIUS = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  '2xl': 24,
  full: 999,
};

// ── Artwork Types ─────────────────────────────────────────────────────────────
export const ARTWORK_TYPES = [
  { label: 'Painting', value: 'Painting' },
  { label: 'Sculpture', value: 'Sculpture' },
  { label: 'Digital', value: 'Digital' },
  { label: 'Photography', value: 'Photography' },
  { label: 'Installation', value: 'Installation' },
];

// ── Sort Options ──────────────────────────────────────────────────────────────
export const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Oldest', value: 'oldest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Most Liked', value: 'most_liked' },
  { label: 'Top Rated', value: 'top_rated' },
];

// ── AsyncStorage Keys ─────────────────────────────────────────────────────────
export const STORAGE_KEYS = {
  AUTH: 'auth-storage',
  CART: 'cart-storage',
  RECENTLY_VIEWED: 'recently-viewed',
};

