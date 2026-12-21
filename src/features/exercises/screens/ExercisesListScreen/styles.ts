import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(
  ({ colors, spacing }, { topInset }: { topInset: number }) => ({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg + topInset,
    },
  }),
);
