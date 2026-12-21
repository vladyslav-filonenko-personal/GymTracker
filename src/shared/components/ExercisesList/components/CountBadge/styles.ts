import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, radius, typography }) => ({
  badge: {
    position: 'absolute',
    top: -spacing.sm,
    right: -spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 20,
    minHeight: 20,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.accent.primary,
    borderRadius: radius.full,
  },
  count: {
    ...typography.captionBold,
    color: colors.static.black,
  },
}));
