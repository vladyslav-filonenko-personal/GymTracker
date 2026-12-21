import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, radius, typography }) => ({
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingLeft: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  input: {
    ...typography.body.md,
    flex: 1,
    alignSelf: 'stretch',
    paddingHorizontal: spacing.sm,
    paddingVertical: 0,
  },
  clearButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
  },
}));
