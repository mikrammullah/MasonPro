export const Colors = {
  // ─── Brand ────────────────────────────────────────────────
  primary: '#EA580C',       // Site Orange — CTAs, active states
  primaryLight: '#FED7AA',  // Orange tint — pressed backgrounds
  primaryDark: '#C2410C',   // Deeper orange — borders, shadows

  // ─── Semantic ─────────────────────────────────────────────
  danger: '#DC2626',        // Safety Red — warnings, hazards
  dangerLight: '#FEE2E2',   // Red tint
  warning: '#F59E0B',       // Amber — pro tips, caution
  warningLight: '#FEF3C7',  // Amber tint
  success: '#16A34A',       // Green — completion, OK states
  successLight: '#DCFCE7',

  // ─── Neutrals ─────────────────────────────────────────────
  background: '#F9FAFB',    // Plaster White — screen bg
  surface: '#FFFFFF',       // Card surface
  surfaceAlt: '#F3F4F6',    // Subtle section bg
  border: '#E5E7EB',        // Default border
  borderStrong: '#D1D5DB',

  // ─── Text ─────────────────────────────────────────────────
  textPrimary: '#374151',   // Concrete Gray — body copy
  textSecondary: '#6B7280', // Muted labels
  textTertiary: '#9CA3AF',  // Hints, placeholders
  textInverse: '#FFFFFF',   // Text on dark surfaces
  textOnPrimary: '#FFFFFF',

  // ─── Tab bar ─────────────────────────────────────────────
  tabBar: '#1F2937',        // Dark slate — bottom bar bg
  tabBarInactive: '#6B7280',
  tabBarActive: '#EA580C',
} as const;

export type Color = typeof Colors[keyof typeof Colors];
