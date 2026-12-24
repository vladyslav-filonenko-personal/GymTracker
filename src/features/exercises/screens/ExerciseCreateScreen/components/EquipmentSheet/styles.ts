import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ spacing }, { bottomInset }: { bottomInset: number }) => ({
  list: {
    flex: 1,
  },
  options: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm + bottomInset,
  },
}));
