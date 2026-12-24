import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(
  (
    { colors, spacing, typography },
    { topInset, bottomInset }: { topInset: number; bottomInset: number },
  ) => ({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
      paddingHorizontal: spacing.lg,
    },
    // The insets are inside the content, so the list scrolls behind the header and the tab bar.
    listContent: {
      paddingTop: spacing.lg + topInset,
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
