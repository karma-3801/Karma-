
import { ThemeOption, ThemeName } from "./types";

export const THEMES: Record<ThemeName, ThemeOption> = {
  Carbon: { name: 'Carbon', color: '#18181b', accent: '#f4f4f5' },
  Forest: { name: 'Forest', color: '#064e3b', accent: '#ecfdf5' }, // Dark Green
  Indigo: { name: 'Electric', color: '#6366f1', accent: '#e0e7ff' },
  Magenta: { name: 'Berry', color: '#d946ef', accent: '#fae8ff' },
  Teal: { name: 'Aqua', color: '#14b8a6', accent: '#ccfbf1' },
  Amber: { name: 'Solar', color: '#f59e0b', accent: '#fef3c7' },
  Rose: { name: 'Crimson', color: '#f43f5e', accent: '#ffe4e6' },
  Dark: { name: 'Midnight', color: '#475569', accent: '#f1f5f9' },
  
  // Immersive Themes
  Aggressive: { name: 'Aggressive', color: '#ef4444', accent: '#fee2e2' }, // Red - Fiery
  Focused: { name: 'Focused', color: '#2563eb', accent: '#dbeafe' }, // Blue - Laser
  Cool: { name: 'Cool', color: '#06b6d4', accent: '#cffafe' }, // Cyan - Icy
  Comeback: { name: 'Comeback', color: '#eab308', accent: '#fef9c3' }, // Gold - Triumph

  Custom: { name: 'Custom', color: '#18181b', accent: '#f4f4f5' },
};

export const CATEGORIES = ['Health', 'Work', 'Learning', 'Home', 'Mindfulness'];
export const EMOJIS = ['📝', '🏃', '💊', '📚', '🧘', '💧', '🥗', '💻', '🧹', '🎨'];

// Initial Routine is now effectively a placeholder schema, 
// as the App logic checks local storage or triggers onboarding for new users.
export const INITIAL_ROUTINE = {
  id: 'default-routine',
  name: '',
  duration: 'Day' as const,
  weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  tasks: [],
  themeSettings: {
    color: '#064e3b', // Default to Dark Green
    opacity: 0.8,
    mode: 'light' as const
  },
  lastLoginDate: new Date().toDateString()
};
