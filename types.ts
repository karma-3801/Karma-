
export type DurationType = 'Day' | 'Week' | 'Month' | 'Year' | 'Custom';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  gender?: 'male' | 'female' | 'other';
  contactMethod?: 'email' | 'phone';
  contactValue?: string;
}

export interface TaskHistory {
  date: string; // ISO date string YYYY-MM-DD
  completed: boolean;
}

export interface MemoryFragment {
  id: string;
  timestamp: number;
  content: string;
  target: string; // "Email" or "Phone"
  targetValue: string;
  status: 'synced' | 'transmitting';
}

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  highlightCoordinates: {
    x: number; 
    y: number; 
    z?: number; // Added Z for 3D body positioning
  }[];
}

export interface TutorialData {
  instrument: 'guitar' | 'piano' | 'drums' | 'yoga' | 'generic';
  steps: TutorialStep[];
}

export interface Task {
  id: string;
  title: string;
  isCompleted: boolean;
  category: string;
  emoji: string;
  createdAt: number;
  streak: number;
  history: TaskHistory[];
  hasTutorial?: boolean;
}

export interface Routine {
  id: string;
  name: string;
  duration: DurationType;
  customEndDate?: number; 
  weekdays: string[]; 
  tasks: Task[];
  themeSettings: ThemeSettings;
  lastLoginDate: string; 
  memories?: MemoryFragment[];
}

export interface ThemeSettings {
  color: string;
  opacity: number; 
  mode: 'light' | 'dark';
}

export interface ThemeOption {
  name: string;
  color: string; 
  accent: string;
  bgClass?: string;
}

export interface StatData {
  name: string;
  value: number;
  fill: string;
}

export type ThemeName = 'Carbon' | 'Forest' | 'Indigo' | 'Magenta' | 'Teal' | 'Amber' | 'Rose' | 'Dark' | 'Aggressive' | 'Focused' | 'Cool' | 'Comeback' | 'Custom';

export interface QuizSelections {
  1: string; 
  2: string; 
  3: string; 
  4: string; 
  5: string; 
  6: string; 
  7: string; 
}

export interface GeneratedRoutineData {
  name: string;
  tasks: Partial<Task>[];
  strategy: string; 
}
