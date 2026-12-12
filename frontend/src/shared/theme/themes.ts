import { brand, gradients } from './brand';

export type ThemeMode = 'color' | 'dark' | 'light';

// Every screen reads these tokens through useTheme()
export interface AppTheme {
  
  mode: ThemeMode;
  bg: string;              // screen background
  surface: string;         // cards, chips, inputs, popups' cards
  text: string;            // main text
  textMuted: string;       // labels, captions, icons
  placeholder: string;
  accent: string;          // links and selected text
  accentSoft: string;      // tinted fills (tags, selected rows, idle bars)
  accentBorder: string;
  outline: string;         // outlined pills
  divider: string;         // hairlines
  headingGradient: readonly [string, string, ...string[]]; // big page titles
  wordmarkGradient: readonly [string, string, ...string[]]; // "Salonova" text
  statusBar: 'dark-content' | 'light-content';
  card: string;            // cream cards, search bar, idle chips
  buttonGradient: readonly [string, string, ...string[]]; // filled buttons, active chips, avatars
  buttonText: string;      // text on those buttons
  avatarGradient: readonly [string, string, ...string[]]; // initials badges (like AH, RK)
}

// The original Salonova look (lavender background)
const color: AppTheme = {
  mode: 'color',
  bg: brand.lavender,
  surface: brand.white,
  text: brand.plumDeep,
  textMuted: brand.fieldLabel,
  placeholder: brand.placeholder,
  accent: brand.purple,
  accentSoft: 'rgba(107, 74, 58, 0.12)',
  accentBorder: 'rgba(107, 74, 58, 0.2)',
  outline: brand.fieldLabel,
  divider: 'rgba(46, 42, 40, 0.2)',
  headingGradient: gradients.heading,
  wordmarkGradient: gradients.wordmark,
  statusBar: 'dark-content',
  card: brand.cream,
  buttonGradient: gradients.button,
  buttonText: brand.white,
  avatarGradient: [brand.plumDeep, brand.purple],// dark brown, #2E2A28 to #6B4A3A (your Figma)
};

// Clean white look: cards and buttons are soft translucent shades, no gradients
// Clean white look: black text, no colored text
const light: AppTheme = {
  ...color,
  mode: 'light',
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  text: '#000000',
  textMuted: '#3A3A3A',
  placeholder: '#6B6B6B',
  accent: '#000000',
  accentSoft: 'rgba(0, 0, 0, 0.06)',
  accentBorder: 'rgba(0, 0, 0, 0.12)',
  outline: '#000000',
  divider: 'rgba(0, 0, 0, 0.12)',
  headingGradient: ['#000000', '#000000'],
  wordmarkGradient: ['#000000', '#000000'],
  buttonGradient: ['#000000', '#2A2A30', '#000000'],
  buttonText: '#FFFFFF',
  avatarGradient: ['#000000', '#2A2A30'],
};
// Black background, white text, translucent buttons and cards, no gradients
const dark: AppTheme = {
  mode: 'dark',
  bg: '#0B0B0D',
  surface: '#1A1A1E',
  text: '#FFFFFF',
  textMuted: '#A9A9B3',
  placeholder: '#77777F',
  accent: '#FFFFFF',
  accentSoft: 'rgba(255, 255, 255, 0.08)',
  accentBorder: 'rgba(255, 255, 255, 0.16)',
  outline: '#8A8A94',
  divider: 'rgba(255, 255, 255, 0.14)',
  headingGradient: ['#FFFFFF', '#FFFFFF'],
  wordmarkGradient: ['#FFFFFF', '#FFFFFF'],
  statusBar: 'light-content',
  card: 'rgba(255, 255, 255, 0.06)',
  buttonGradient: ['#000000', '#2A2A30', '#000000'],
  buttonText: '#FFFFFF',
  avatarGradient: ['#000000', '#2A2A30'],
};

export const themes: Record<ThemeMode, AppTheme> = { color, light, dark };