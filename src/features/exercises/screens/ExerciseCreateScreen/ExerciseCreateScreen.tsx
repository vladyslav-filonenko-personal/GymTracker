import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BODYWEIGHT_EQUIPMENT_NAME,
  NAME_MAX_LENGTH,
  STEP_COUNT,
  SUGGESTION_KEYS,
  WIZARD_STEPS,
} from './constants';
import { useExerciseCreateScreen } from './hooks';
import { useStyles } from './styles';

export const ExerciseCreateScreen = () => {
  const { t } = useTranslation();
  const { top: topInset, bottom: bottomInset } = useSafeAreaInsets();
  const { styles, colors } = useStyles({ topInset, bottomInset });
  const state = useExerciseCreateScreen();

  const stepLabels = [
    t('exercises.steps.name'),
    t('exercises.steps.discipline'),
    t('exercises.steps.muscles'),
    t('exercises.steps.equipment'),
    t('exercises.steps.tracking'),
    t('exercises.steps.review'),
  ];

  const renderSelectionCard = (
    label: string,
    selected: boolean,
    onPress: () => void,
    compact = false,
  ) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={[
        styles.selectionCard,
        compact && styles.muscleCard,
        selected && styles.selectionCardSelected,
      ]}
    >
      <Text style={[styles.selectionText, selected && styles.selectionTextSelected]}>{label}</Text>

      {selected ? (
        <View style={styles.check}>
          <Text style={styles.checkText}>✓</Text>
        </View>
      ) : null}
    </Pressable>
  );

  const renderNameStep = () => (
    <>
      <Text style={styles.heading}>{t('exercises.name')}</Text>

      <Text style={styles.description}>{t('exercises.nameDescription')}</Text>

      <TextInput
        autoFocus
        maxLength={NAME_MAX_LENGTH}
        onBlur={() => state.setIsNameFocused(false)}
        onChangeText={state.setName}
        onFocus={() => state.setIsNameFocused(true)}
        placeholder={t('exercises.nameHint')}
        placeholderTextColor={colors.text.secondary}
        style={[styles.input, state.isNameFocused && styles.inputFocused]}
        value={state.draft.name}
      />

      <Text style={styles.counter}>{`${state.draft.name.length}/${NAME_MAX_LENGTH}`}</Text>

      <Text style={styles.sectionLabel}>{t('exercises.quickSuggestions')}</Text>

      <View style={styles.chipRow}>
        {SUGGESTION_KEYS.map(key => (
          <Pressable
            key={key}
            onPress={() => state.setName(t(`exercises.suggestions.${key}`))}
            style={styles.chip}
          >
            <Text style={styles.chipText}>{t(`exercises.suggestions.${key}`)}</Text>
          </Pressable>
        ))}
      </View>
    </>
  );

  const renderDisciplineStep = () => (
    <>
      <Text style={styles.heading}>{t('exercises.steps.discipline')}</Text>

      <Text style={styles.description}>{t('exercises.sportDescription')}</Text>

      <View style={styles.selectionList}>
        {state.disciplines.map(item =>
          renderSelectionCard(item.name, state.selectedDiscipline?.id === item.id, () =>
            state.selectDiscipline(item.id),
          ),
        )}
      </View>

      <View style={styles.addRow}>
        <TextInput
          onChangeText={state.setNewDiscipline}
          placeholder={t('exercises.addNew')}
          placeholderTextColor={colors.text.secondary}
          style={[styles.input, styles.addInput]}
          value={state.newDiscipline}
        />

        <Pressable onPress={() => void state.addDiscipline()} style={styles.addButton}>
          <Text style={styles.chipText}>+</Text>
        </Pressable>
      </View>
    </>
  );

  const renderMusclesStep = () => (
    <>
      <Text style={styles.heading}>{t('exercises.muscles')}</Text>

      <Text style={styles.description}>{t('exercises.musclesDescription')}</Text>

      <View style={styles.chipRow}>
        {state.mainMuscles.map(item => (
          <Pressable
            key={item.id}
            onPress={() => state.toggleMuscleGroup(item.id)}
            style={styles.chip}
          >
            <Text style={styles.chipText}>{item.name}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.muscleGrid}>
        {state.muscles.map(item =>
          renderSelectionCard(
            item.name,
            state.draft.muscleIds.includes(item.id),
            () => state.toggleMuscle(item.id),
            true,
          ),
        )}
      </View>

      {state.draft.muscleIds.length > 0 ? (
        <Pressable onPress={state.clearMuscles}>
          <Text style={styles.clear}>{t('exercises.clearSelection')}</Text>
        </Pressable>
      ) : null}
    </>
  );

  const renderEquipmentStep = () => (
    <>
      <Text style={styles.heading}>{t('exercises.equipment')}</Text>

      <Text style={styles.description}>{t('exercises.equipmentDescription')}</Text>

      <View style={styles.selectionList}>
        {state.equipment.map(item =>
          renderSelectionCard(
            item.name === BODYWEIGHT_EQUIPMENT_NAME
              ? t('exercises.bodyweightEquipment')
              : item.name,
            state.selectedEquipment?.id === item.id,
            () => state.selectEquipment(item.id),
          ),
        )}
      </View>

      <View style={styles.addRow}>
        <TextInput
          onChangeText={state.setNewEquipment}
          placeholder={t('exercises.addNew')}
          placeholderTextColor={colors.text.secondary}
          style={[styles.input, styles.addInput]}
          value={state.newEquipment}
        />

        <Pressable onPress={() => void state.addEquipment()} style={styles.addButton}>
          <Text style={styles.chipText}>+</Text>
        </Pressable>
      </View>
    </>
  );

  const renderTrackingStep = () => (
    <>
      <Text style={styles.heading}>{t('exercises.tracking')}</Text>

      <Text style={styles.description}>{t('exercises.trackingDescription')}</Text>

      <View style={styles.selectionList}>
        {state.trackingMetrics.map(metric =>
          renderSelectionCard(
            t(`exercises.trackingOptions.${metric.name}`, { defaultValue: metric.name }),
            state.draft.trackingMetricId === metric.id,
            () => state.selectTrackingMetric(metric.id),
          ),
        )}
      </View>
    </>
  );

  const renderReviewStep = () => (
    <>
      <Text style={styles.heading}>{t('exercises.steps.review')}</Text>

      <Text style={styles.description}>{t('exercises.reviewDescription')}</Text>

      <View style={styles.reviewCard}>
        <Text style={styles.reviewLabel}>{t('exercises.name')}</Text>

        <Text style={styles.reviewValue}>{state.draft.name.trim()}</Text>

        <View style={styles.reviewGroup}>
          <Text style={styles.reviewLabel}>{t('exercises.discipline')}</Text>

          <Text style={styles.reviewText}>{state.selectedDiscipline?.name}</Text>
        </View>

        <View style={styles.reviewGroup}>
          <Text style={styles.reviewLabel}>{t('exercises.muscles')}</Text>

          <Text style={styles.reviewText}>
            {state.selectedMuscles.length > 0
              ? state.selectedMuscles.map(item => item.name).join(', ')
              : t('exercises.noSelection')}
          </Text>
        </View>

        <View style={styles.reviewGroup}>
          <Text style={styles.reviewLabel}>{t('exercises.equipment')}</Text>

          <Text style={styles.reviewText}>{state.selectedEquipment?.name}</Text>
        </View>

        <View style={styles.reviewGroup}>
          <Text style={styles.reviewLabel}>{t('exercises.tracking')}</Text>

          <Text style={styles.reviewText}>
            {state.selectedTrackingMetric
              ? t(`exercises.trackingOptions.${state.selectedTrackingMetric.name}`, {
                  defaultValue: state.selectedTrackingMetric.name,
                })
              : t('exercises.noSelection')}
          </Text>
        </View>
      </View>
    </>
  );

  const renderStep = () => {
    if (state.step === WIZARD_STEPS.NAME) return renderNameStep();

    if (state.step === WIZARD_STEPS.DISCIPLINE) return renderDisciplineStep();

    if (state.step === WIZARD_STEPS.MUSCLES) return renderMusclesStep();

    if (state.step === WIZARD_STEPS.EQUIPMENT) return renderEquipmentStep();

    if (state.step === WIZARD_STEPS.TRACKING) return renderTrackingStep();

    return renderReviewStep();
  };

  if (state.isLoading) return <View style={styles.container} />;

  const isSubmitDisabled = !state.canContinue || state.isSaving;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <Pressable
            accessibilityLabel={t('exercises.back')}
            onPress={state.goBack}
            style={styles.backButton}
          >
            <Text style={styles.backText}>{'<'}</Text>
          </Pressable>

          <View style={styles.titleBlock}>
            <Text style={styles.title}>{t('exercises.createTitle')}</Text>

            <Text style={styles.stepText}>
              {t('exercises.stepOf', { current: state.step + 1, total: STEP_COUNT })}
            </Text>
          </View>
        </View>

        <View style={styles.progressRow}>
          {stepLabels.map((label, index) => (
            <View
              key={label}
              style={[styles.progressTrack, index <= state.step && styles.progressActive]}
            />
          ))}
        </View>

        <View style={styles.stepLabels}>
          {stepLabels.map((label, index) => (
            <Text
              key={label}
              style={[styles.stepLabel, index <= state.step && styles.stepLabelActive]}
            >
              {label}
            </Text>
          ))}
        </View>

        <View style={styles.body}>
          {renderStep()}

          {state.error ? <Text style={styles.error}>{state.error}</Text> : null}
        </View>

        <View style={styles.footer}>
          <Pressable
            disabled={isSubmitDisabled}
            onPress={state.submit}
            style={[styles.continueButton, isSubmitDisabled && styles.continueButtonDisabled]}
          >
            <Text style={styles.continueText}>
              {state.isLastStep ? t('exercises.saveExercise') : t('exercises.continue')}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
};
