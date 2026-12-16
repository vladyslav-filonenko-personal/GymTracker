import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, radius, typography }) => ({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'transparent',
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  tabContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    padding: 6,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  tabFocused: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  label: {
    ...typography.body,
    color: 'white',
  },
  labelFocused: {
    color: colors.text.primary,
  },
}));
