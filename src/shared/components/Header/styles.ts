import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(
  ({ colors, spacing, radius, typography }, { topInset }: { topInset: number }) => ({
    header: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 999,
      marginBottom: spacing.md,
      paddingTop: topInset,
    },
    headerContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      alignSelf: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
      height: 50,
      borderRadius: radius.full,
    },
    headerTitleText: {
      ...typography.body.mdStrong,
      color: colors.text.primary,
      letterSpacing: 1,
      verticalAlign: 'middle',
    },
    backButton: {
      position: 'absolute',
      left: 0,
      height: 50,
      width: 50,
    },
    addButton: {
      position: 'absolute',
      right: 0,
      height: 50,
      width: 50,
    },
    buttonGlass: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.full,
    },
  }),
);
