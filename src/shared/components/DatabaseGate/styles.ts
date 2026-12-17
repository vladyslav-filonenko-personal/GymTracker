import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, typography }) => ({
  container: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: colors.background.primary,
    paddingHorizontal: spacing.lg,
  },
  errorText: {
    ...typography.body.md,
    color: colors.status.error,
    textAlign: 'center' as const,
  },
}));
