import { createStyles } from 'src/shared/utils';

import { getMuscleGroupColor } from './helpers';

export const useStyles = createStyles(
  ({ colors, spacing, radius, typography }, { groupName }: { groupName: string }) => {
    const color = getMuscleGroupColor(groupName, colors);

    return {
      badge: {
        borderWidth: 1,
        borderColor: color,
        borderRadius: radius.full,
        paddingHorizontal: spacing.sm,
      },
      name: {
        ...typography.label,
        color,
      },
    };
  },
);
