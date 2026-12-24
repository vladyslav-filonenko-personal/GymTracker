import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header, MuscleBadge } from 'src/shared/components';

import { ChipGroup, EquipmentSheet, MusclesSheet, SelectField } from './components';
import { NAME_MAX_LENGTH } from './constants';
import { useExerciseCreateScreen } from './hooks';
import { useStyles } from './styles';

export const ExerciseCreateScreen = () => {
  const { t } = useTranslation();
  const { top: topInset, bottom: bottomInset } = useSafeAreaInsets();
  const { styles, colors } = useStyles({ topInset, bottomInset });
  const {
    draft,
    options,
    selectedMuscles,
    selectedEquipment,
    openedSheet,
    isLoading,
    hasLoadError,
    hasSaveError,
    isDuplicateName,
    canSave,
    setName,
    selectDiscipline,
    selectTrackingMetric,
    openSheet,
    closeSheet,
    confirmMuscles,
    selectEquipment,
    goBack,
    save,
  } = useExerciseCreateScreen();

  const trackingOptions = options.trackingMetrics.map(({ id, name }) => ({
    id,
    name: t(`exercises.trackingOptions.${name}`, { defaultValue: name }),
  }));

  const renderForm = () => (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.field}>
        <Text style={styles.label}>{t('exercises.name')}</Text>

        <TextInput
          accessibilityLabel={t('exercises.name')}
          maxLength={NAME_MAX_LENGTH}
          onChangeText={setName}
          placeholder={t('exercises.nameHint')}
          placeholderTextColor={colors.text.secondary}
          returnKeyType="done"
          style={[styles.input, isDuplicateName && styles.inputError]}
          value={draft.name}
        />

        <View style={styles.nameInfo}>
          <Text accessibilityLiveRegion="polite" style={styles.nameError}>
            {isDuplicateName ? t('exercises.duplicate') : ''}
          </Text>

          <Text style={styles.counter}>{`${draft.name.length}/${NAME_MAX_LENGTH}`}</Text>
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t('exercises.discipline')}</Text>

        <ChipGroup
          accessibilityLabel={t('exercises.discipline')}
          options={options.disciplines}
          selectedId={draft.disciplineId}
          onSelect={selectDiscipline}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t('exercises.musclesOptional')}</Text>

        <SelectField
          accessibilityLabel={t('exercises.musclesOptional')}
          value={selectedMuscles.map(({ name }) => name).join(', ') || undefined}
          placeholder={t('exercises.noSelection')}
          isDisabled={hasLoadError}
          onPress={() => openSheet('muscles')}
        >
          <View testID="muscle-badges" style={styles.badges}>
            {selectedMuscles.map(({ id, name, groupName }) => (
              <MuscleBadge key={id} name={name} groupName={groupName} />
            ))}
          </View>
        </SelectField>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t('exercises.equipment')}</Text>

        <SelectField
          accessibilityLabel={t('exercises.equipment')}
          value={selectedEquipment?.name}
          placeholder={t('exercises.noSelection')}
          isDisabled={hasLoadError}
          onPress={() => openSheet('equipment')}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t('exercises.tracking')}</Text>

        <ChipGroup
          accessibilityLabel={t('exercises.tracking')}
          options={trackingOptions}
          selectedId={draft.trackingMetricId}
          onSelect={selectTrackingMetric}
        />
      </View>

      {(hasLoadError || hasSaveError) && (
        <Text accessibilityRole="alert" style={styles.error}>
          {t(hasLoadError ? 'exercises.loadError' : 'exercises.saveError')}
        </Text>
      )}

      <Pressable
        accessibilityRole="button"
        disabled={!canSave}
        onPress={() => void save()}
        style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
      >
        <Text style={styles.saveText}>{t('exercises.saveExercise')}</Text>
      </Pressable>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <Header
        title={t('exercises.createTitle')}
        onBackPress={goBack}
        backAccessibilityLabel={t('exercises.back')}
      />

      {!isLoading && renderForm()}

      {openedSheet === 'muscles' && (
        <MusclesSheet
          muscleGroups={options.muscleGroups}
          selectedIds={draft.muscleIds}
          onConfirm={confirmMuscles}
          onClose={closeSheet}
        />
      )}

      {openedSheet === 'equipment' && (
        <EquipmentSheet
          equipment={options.equipment}
          selectedId={draft.equipmentId}
          onSelect={selectEquipment}
          onClose={closeSheet}
        />
      )}
    </View>
  );
};
