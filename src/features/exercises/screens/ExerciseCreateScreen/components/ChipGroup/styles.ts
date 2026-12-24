import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, radius, typography, isDark }) => ({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  chipSelected: {
    backgroundColor: colors.accent.secondaryLight,
    borderColor: colors.accent.primary,
  },
  label: {
    ...typography.body.mdStrong,
    color: colors.text.secondary,
  },
  labelSelected: {
    // The accent colour is not readable on light backgrounds.
    color: isDark ? colors.accent.primary : colors.text.primary,
  },
}));
