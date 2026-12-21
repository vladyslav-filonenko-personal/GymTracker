import { Pressable, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { useStyles } from './styles';

interface NoResultsProps {
  onShowAll: () => void;
}

export const NoResults = ({ onShowAll }: NoResultsProps) => {
  const { t } = useTranslation();
  const { styles } = useStyles();

  return (
    <View style={styles.container}>
      <Text style={styles.message}>{t('exercises.noResults')}</Text>

      <Pressable accessibilityRole="button" onPress={onShowAll} style={styles.button}>
        <Text style={styles.buttonText}>{t('exercises.showAll')}</Text>
      </Pressable>
    </View>
  );
};
