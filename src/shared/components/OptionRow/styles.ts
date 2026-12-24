import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ spacing, typography }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 48,
  },
  name: {
    ...typography.body.md,
    flex: 1,
  },
}));
