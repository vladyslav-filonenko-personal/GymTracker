import { ScrollView } from 'react-native';

import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Equipment } from 'src/db/schema';
import { BottomSheet, OptionRow, useSwipeToClose } from 'src/shared/components';

import { useStyles } from './styles';

interface EquipmentSheetProps {
  equipment: Equipment[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onClose: () => void;
}

export const EquipmentSheet = ({
  equipment,
  selectedId,
  onSelect,
  onClose,
}: EquipmentSheetProps) => {
  const { t } = useTranslation();
  const { bottom: bottomInset } = useSafeAreaInsets();
  const { styles } = useStyles({ bottomInset });
  const { slideOut, sheetAnimatedStyle, swipeGesture } = useSwipeToClose(onClose);

  return (
    <BottomSheet
      title={t('exercises.equipment')}
      closeAccessibilityLabel={t('exercises.closeSheet')}
      onClose={() => slideOut(onClose)}
      sheetAnimatedStyle={sheetAnimatedStyle}
      swipeGesture={swipeGesture}
    >
      <ScrollView contentContainerStyle={styles.options} style={styles.list}>
        {equipment.map(({ id, name }) => (
          <OptionRow
            key={id}
            accessibilityRole="radio"
            name={name}
            isSelected={id === selectedId}
            onPress={() => slideOut(() => onSelect(id))}
          />
        ))}
      </ScrollView>
    </BottomSheet>
  );
};
