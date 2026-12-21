import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, typography }) => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 48,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.heading.sm,
    flex: 1,
  },
  count: {
    ...typography.body.mdStrong,
    color: colors.text.secondary,
  },
}));
