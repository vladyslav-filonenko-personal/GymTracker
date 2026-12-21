import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, radius, typography }) => ({
  container: {
    alignItems: 'center',
    gap: spacing.lg,
    paddingTop: spacing.huge,
  },
  message: {
    ...typography.body.md,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.accent.primary,
    borderRadius: radius.lg,
  },
  buttonText: {
    ...typography.body.mdStrong,
    color: colors.static.black,
  },
}));
