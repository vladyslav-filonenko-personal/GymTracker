import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, radius }) => ({
  card: {
    backgroundColor: colors.background.card,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  group: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingLeft: spacing.lg,
  },
  expandButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 56,
    height: 56,
  },
  muscles: {
    paddingLeft: spacing.huge,
    paddingRight: spacing.lg,
    paddingBottom: spacing.sm,
  },
}));
