import { Pressable, TextInput, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { CloseIcon, SearchIcon } from 'src/shared/icons';

import { useStyles } from './styles';

interface SearchInputProps {
  value: string;
  onChangeText: (value: string) => void;
  onClear: () => void;
}

export const SearchInput = ({ value, onChangeText, onClear }: SearchInputProps) => {
  const { t } = useTranslation();
  const { styles, colors } = useStyles();

  return (
    <View style={styles.container}>
      <SearchIcon width={20} height={20} color={colors.text.secondary} />

      <TextInput
        accessibilityLabel={t('exercises.searchPlaceholder')}
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={onChangeText}
        placeholder={t('exercises.searchPlaceholder')}
        placeholderTextColor={colors.text.secondary}
        returnKeyType="search"
        style={styles.input}
        value={value}
      />

      {value.length > 0 && (
        <Pressable
          accessibilityLabel={t('exercises.clearSearch')}
          accessibilityRole="button"
          onPress={onClear}
          style={styles.clearButton}
        >
          <CloseIcon width={20} height={20} color={colors.text.secondary} />
        </Pressable>
      )}
    </View>
  );
};
