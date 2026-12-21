import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, radius }) => ({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
}));
