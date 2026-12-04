export const brand = {
  plumDeep: '#2E2A28',
  purple: '#6B4A3A',
  rose: '#B76E79',
  logoFrom: '#2E2A28',
  logoTo: '#6B4A3A',
  wordmarkFrom: '#2E2A28',
  wordmarkTo: '#6B4A3A',
  cream: '#F7E7CE',
  muted: '#C9B7CC',
  white: '#FFFFFF',
  lavender: '#fffbf7',
  gold: '#B8955A',
  fieldBorder: '#6B4A3A',
  placeholder: '#9C8A82',
  danger: '#C0444F',
  fieldLabel: '#2e2a28',
} as const;

export const gradients = {
 button: [brand.rose, brand.purple, brand.rose],
  logo: [brand.logoFrom, brand.logoTo],
  wordmark: [brand.wordmarkFrom, brand.wordmarkTo],
  heading: [brand.rose, brand.purple,brand.rose],
} as const;