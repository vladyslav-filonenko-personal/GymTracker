import { HEADER_HEIGHT, TAB_BAR_HEIGHT } from 'src/shared/constants';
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
      paddingTop: spacing.lg + topInset,
    },
    listContent: {
      paddingTop: HEADER_HEIGHT + topInset,
      paddingBottom: TAB_BAR_HEIGHT + bottomInset,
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
