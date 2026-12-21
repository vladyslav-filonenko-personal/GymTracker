import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, radius, typography, isDark }) => ({
  container: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  tabActive: {
    backgroundColor: colors.accent.secondaryLight,
    borderColor: colors.accent.primary,
  },
  label: {
    ...typography.captionBold,
    color: colors.text.secondary,
    textTransform: 'uppercase',
  },
  labelActive: {
    // The accent colour is not readable on light backgrounds.
    color: isDark ? colors.accent.primary : colors.text.primary,
  },
}));
