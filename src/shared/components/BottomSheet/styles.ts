import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(
  ({ colors, spacing, radius, typography, isDark }, { bottomInset }: { bottomInset: number }) => ({
    backdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: colors.overlay.backdrop,
    },
    sheet: {
      height: '85%',
      backgroundColor: colors.background.primary,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
    },
    header: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.sm,
    },
    dragHandle: {
      alignSelf: 'center',
      width: 40,
      height: 4,
      marginVertical: spacing.md,
      backgroundColor: colors.text.muted,
      borderRadius: radius.full,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    headerInfo: {
      flex: 1,
    },
    title: {
      ...typography.heading.smHeavy,
      textTransform: 'uppercase',
    },
    subtitle: {
      ...typography.captionBold,
      // The accent colour is not readable on light backgrounds.
      color: isDark ? colors.accent.primary : colors.text.primary,
      textTransform: 'uppercase',
    },
    closeButton: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 48,
      height: 48,
      backgroundColor: colors.surface,
      borderRadius: radius.full,
    },
    footer: {
      paddingTop: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.md + bottomInset,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    confirmButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      minHeight: 48,
      backgroundColor: colors.accent.primary,
      borderRadius: radius.lg,
    },
    confirmText: {
      ...typography.body.mdBold,
      color: colors.static.black,
      textTransform: 'uppercase',
    },
  }),
);
