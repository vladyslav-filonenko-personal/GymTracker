import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ spacing }) => ({
  list: {
    flex: 1,
  },
  options: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
}));
