import { getMuscleGroupColor } from 'src/shared/components/MuscleBadge';
import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(
  (
    { colors, radius },
    { isChecked, groupName }: { isChecked: boolean; groupName: string | undefined },
  ) => {
    const checkedColor = groupName ? getMuscleGroupColor(groupName, colors) : colors.accent.primary;

    return {
      circle: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 24,
        height: 24,
        borderRadius: radius.full,
        borderWidth: 2,
        borderColor: isChecked ? checkedColor : colors.text.muted,
        backgroundColor: isChecked ? checkedColor : 'transparent',
      },
    };
  },
);
