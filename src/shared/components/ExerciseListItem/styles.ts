import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, radius, typography }) => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.background.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  info: {
    flex: 1,
    gap: spacing.sm,
  },
  name: {
    ...typography.body.mdStrong,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  equipment: {
    ...typography.body.sm,
    maxWidth: '40%',
    color: colors.text.secondary,
    textAlign: 'right',
  },
}));
