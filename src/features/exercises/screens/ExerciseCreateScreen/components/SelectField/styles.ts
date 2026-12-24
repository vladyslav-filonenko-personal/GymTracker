import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, radius, typography }) => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  content: {
    flex: 1,
  },
  value: {
    ...typography.body.md,
  },
  placeholder: {
    ...typography.body.md,
    color: colors.text.secondary,
  },
}));
