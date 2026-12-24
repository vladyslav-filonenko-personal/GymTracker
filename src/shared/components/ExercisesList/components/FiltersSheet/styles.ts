import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, radius, typography }) => ({
  clearButton: {
    justifyContent: 'center',
    minHeight: 48,
  },
  clearText: {
    ...typography.label,
    color: colors.text.secondary,
    textDecorationLine: 'underline',
    textTransform: 'uppercase',
  },
  content: {
    flex: 1,
  },
  options: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  loader: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
  },
  retryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
  },
  retryText: {
    ...typography.body.mdStrong,
  },
  errorText: {
    ...typography.body.md,
    color: colors.status.error,
    textAlign: 'center',
  },
}));
