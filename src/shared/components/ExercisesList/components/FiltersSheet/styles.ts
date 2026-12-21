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
    active: {
      ...typography.captionBold,
      // The accent colour is not readable on light backgrounds.
      color: isDark ? colors.accent.primary : colors.text.primary,
      textTransform: 'uppercase',
    },
    clearButton: {
      justifyContent: 'center',
      minHeight: 48,
    },
    clearText: {
      ...typography.label,
      color: colors.text.secondary,
      textDecorationLine: 'underline',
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
    content: {
      flex: 1,
    },
    options: {
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    loader: {
      flex: 1,
    },
    errorContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.lg,
      padding: spacing.lg,
    },
    retryButton: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 48,
      paddingHorizontal: spacing.xl,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
    },
    retryText: {
      ...typography.body.mdStrong,
    },
    errorText: {
      ...typography.body.md,
      color: colors.status.error,
      textAlign: 'center',
    },
    footer: {
      paddingTop: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.md + bottomInset,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    applyButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      minHeight: 48,
      backgroundColor: colors.accent.primary,
      borderRadius: radius.lg,
    },
    applyText: {
      ...typography.body.mdBold,
      color: colors.static.black,
      textTransform: 'uppercase',
    },
  }),
);
