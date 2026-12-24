import { HEADER_HEIGHT, TAB_BAR_HEIGHT } from 'src/shared/constants';
import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(
  (
    { colors, spacing, radius, typography },
    { topInset, bottomInset }: { topInset: number; bottomInset: number },
  ) => ({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
    content: {
      gap: spacing.xxl,
      paddingHorizontal: spacing.lg,
      paddingTop: topInset + HEADER_HEIGHT + spacing.lg,
      paddingBottom: bottomInset + TAB_BAR_HEIGHT + spacing.lg,
    },
    field: {
      gap: spacing.sm,
    },
    label: {
      ...typography.label,
      color: colors.text.secondary,
      textTransform: 'uppercase',
    },
    input: {
      ...typography.body.md,
      height: 48,
      paddingHorizontal: spacing.md,
      paddingVertical: 0,
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: radius.md,
      borderWidth: 1,
    },
    inputError: {
      borderColor: colors.status.error,
    },
    nameInfo: {
      flexDirection: 'row',
      gap: spacing.md,
    },
    nameError: {
      ...typography.body.sm,
      flex: 1,
      color: colors.status.error,
    },
    counter: {
      ...typography.label,
      color: colors.text.secondary,
    },
    badges: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs,
    },
    error: {
      ...typography.body.sm,
      color: colors.status.error,
    },
    saveButton: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 48,
      backgroundColor: colors.accent.primary,
      borderRadius: radius.lg,
    },
    saveButtonDisabled: {
      opacity: 0.35,
    },
    saveText: {
      ...typography.body.mdBold,
      color: colors.static.black,
      textTransform: 'uppercase',
    },
  }),
);
