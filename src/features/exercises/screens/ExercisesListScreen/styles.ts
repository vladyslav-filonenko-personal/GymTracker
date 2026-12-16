import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(
  ({ colors, spacing, typography }, { topInset }: { topInset: number }) => ({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg + topInset,
    },
    header: {
      ...typography.heading.xl,
      color: colors.text.primary,
      letterSpacing: 1,
      marginBottom: spacing.xxxl,
      textTransform: 'uppercase' as const,
    },
    headerRow: {
      alignItems: 'center' as const,
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
    },
    createButton: {
      alignItems: 'center' as const,
      backgroundColor: colors.accent.primary,
      borderRadius: 24,
      height: 48,
      justifyContent: 'center' as const,
      marginBottom: spacing.xxxl,
      width: 48,
    },
    createText: {
      ...typography.heading.md,
      color: colors.background.primary,
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    emptyText: {
      ...typography.body.md,
      color: colors.text.muted,
    },
    loader: {
      flex: 1,
    },
  }),
);
