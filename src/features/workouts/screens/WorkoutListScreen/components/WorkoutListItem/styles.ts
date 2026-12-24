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
    gap: spacing.xs,
  },
  lastDone: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  name: {
    ...typography.body.mdStrong,
  },
  exercises: {
    ...typography.body.sm,
    color: colors.text.secondary,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  startButton: {
    backgroundColor: colors.accent.primary,
  },
}));
