import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(
  (
    { colors, spacing, typography },
    { topInset, bottomInset }: { topInset: number; bottomInset: number },
  ) => ({
    container: {
      flex: 1,
    },
    searchRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      paddingTop: topInset,
      paddingBottom: spacing.sm,
    },
    listContent: {
      paddingBottom: bottomInset,
    },
    messageContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyText: {
      ...typography.body.md,
      color: colors.text.muted,
    },
    errorText: {
      ...typography.body.md,
      color: colors.status.error,
      textAlign: 'center',
    },
    loader: {
      flex: 1,
    },
  }),
);
