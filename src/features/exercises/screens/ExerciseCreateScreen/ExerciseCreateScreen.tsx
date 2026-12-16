import { useMemo, useState } from 'react';

import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { StaticScreenProps, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Muscle } from 'src/db/schema';

import { useExerciseCreateScreen } from './hooks';
import { useStyles } from './styles';

type WizardStep = 0 | 1 | 2 | 3 | 4 | 5;

const STEP_COUNT = 6;
const SUGGESTIONS = [
  'Cable Fly',
  'Nordic Curl',
  'Good Morning',
  'Box Jump',
  'Hip Thrust',
  'Arnold Press',
];

type ExerciseCreateScreenProps = StaticScreenProps<{
  onCancel: () => void;
  onSuccess: () => void;
  id: string;
}>;

export const ExerciseCreateScreen = ({ route }: ExerciseCreateScreenProps) => {
  const { t } = useTranslation();
  const { top: topInset, bottom: bottomInset } = useSafeAreaInsets();
  const { styles } = useStyles({ topInset, bottomInset });
  const state = useExerciseCreateScreen(route.params.onSuccess);
  const [step, setStep] = useState<WizardStep>(0);
  const [isNameFocused, setIsNameFocused] = useState(false);

  const selectedDiscipline = state.disciplines.find(item => item.id === state.draft.disciplineId);
  const selectedEquipment = state.equipment.find(item => item.id === state.draft.equipmentId);
  const selectedTrackingMetric = state.trackingMetrics.find(
    item => item.id === state.draft.trackingMetricId,
  );
  const selectedMuscles = state.muscles.filter(item => state.draft.muscleIds.includes(item.id));
  const mainMuscles = useMemo(
    () => state.muscles.filter(item => item.parentId === null),
    [state.muscles],
  );
  const childMuscles = useMemo(
    () => state.muscles.filter(item => item.parentId !== null),
    [state.muscles],
  );
  const stepLabels = [
    t('exercises.steps.name'),
    t('exercises.steps.discipline'),
    t('exercises.steps.muscles'),
    t('exercises.steps.equipment'),
    t('exercises.steps.tracking'),
    t('exercises.steps.review'),
  ];

  const canContinue = (): boolean => {
    if (step === 0) return state.draft.name.trim().length > 0;

    if (step === 1) return state.draft.disciplineId !== null;

    if (step === 3) return state.draft.equipmentId !== null;

    if (step === 4) return state.draft.trackingMetricId !== null;

    return true;
  };

  const testRoute = useRoute(); // Grab the route context here instead of prop-drilling

  if (testRoute.name === 'ExerciseCreate') {
    return <Text>Bio for {testRoute.params.id}</Text>;
  }

  const goNext = (): void => {
    if (!canContinue()) {
      return;
    }

    setStep(current => (current < STEP_COUNT - 1 ? ((current + 1) as WizardStep) : current));
  };

  const goBack = (): void => {
    if (step === 0) {
      route.params.onCancel();
      return;
    }

    setStep(current => (current - 1) as WizardStep);
  };

  const toggleMuscleGroup = (muscle: Muscle): void => {
    state.toggleMuscle(muscle.id);
    const children = childMuscles.filter(item => item.parentId === muscle.id);

    children.forEach(child => {
      if (state.draft.muscleIds.includes(muscle.id) && state.draft.muscleIds.includes(child.id)) {
        state.toggleMuscle(child.id);
      }
    });
  };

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
        maxLength={48}
        onBlur={() => setIsNameFocused(false)}
        onChangeText={name => state.setDraft(current => ({ ...current, name }))}
        onFocus={() => setIsNameFocused(true)}
        placeholder={t('exercises.nameHint')}
        placeholderTextColor={styles.description.color}
        style={[styles.input, isNameFocused && styles.inputFocused]}
        value={state.draft.name}
      />

      <Text style={styles.counter}>{state.draft.name.length}/48</Text>

      <Text style={styles.sectionLabel}>{t('exercises.quickSuggestions')}</Text>

      <View style={styles.chipRow}>
        {SUGGESTIONS.map(suggestion => (
          <Pressable
            key={suggestion}
            onPress={() => state.setDraft(current => ({ ...current, name: suggestion }))}
            style={styles.chip}
          >
            <Text style={styles.chipText}>{suggestion}</Text>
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
          renderSelectionCard(item.name, selectedDiscipline?.id === item.id, () =>
            state.setDraft(current => ({ ...current, disciplineId: item.id })),
          ),
        )}
      </View>

      <View style={styles.addRow}>
        <TextInput
          onChangeText={state.setNewDiscipline}
          placeholder={t('exercises.addNew')}
          placeholderTextColor={styles.description.color}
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
        {mainMuscles.map(item => (
          <Pressable key={item.id} onPress={() => toggleMuscleGroup(item)} style={styles.chip}>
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
        <Pressable onPress={() => state.setDraft(current => ({ ...current, muscleIds: [] }))}>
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
            item.name === 'No equipment' ? t('exercises.noneEquipment') : item.name,
            selectedEquipment?.id === item.id,
            () => state.setDraft(current => ({ ...current, equipmentId: item.id })),
          ),
        )}
      </View>

      <View style={styles.addRow}>
        <TextInput
          onChangeText={state.setNewEquipment}
          placeholder={t('exercises.addNew')}
          placeholderTextColor={styles.description.color}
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
            () => state.setDraft(current => ({ ...current, trackingMetricId: metric.id })),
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

          <Text style={styles.reviewText}>{selectedDiscipline?.name}</Text>
        </View>

        <View style={styles.reviewGroup}>
          <Text style={styles.reviewLabel}>{t('exercises.muscles')}</Text>

          <Text style={styles.reviewText}>
            {selectedMuscles.length > 0
              ? selectedMuscles.map(item => item.name).join(', ')
              : t('exercises.noSelection')}
          </Text>
        </View>

        <View style={styles.reviewGroup}>
          <Text style={styles.reviewLabel}>{t('exercises.equipment')}</Text>

          <Text style={styles.reviewText}>{selectedEquipment?.name}</Text>
        </View>

        <View style={styles.reviewGroup}>
          <Text style={styles.reviewLabel}>{t('exercises.tracking')}</Text>

          <Text style={styles.reviewText}>
            {selectedTrackingMetric
              ? t(`exercises.trackingOptions.${selectedTrackingMetric.name}`, {
                  defaultValue: selectedTrackingMetric.name,
                })
              : t('exercises.noSelection')}
          </Text>
        </View>
      </View>
    </>
  );

  const renderStep = () => {
    if (step === 0) return renderNameStep();

    if (step === 1) return renderDisciplineStep();

    if (step === 2) return renderMusclesStep();

    if (step === 3) return renderEquipmentStep();

    if (step === 4) return renderTrackingStep();

    return renderReviewStep();
  };

  if (state.isLoading) return <View style={styles.container} />;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <Pressable
            accessibilityLabel={t('exercises.back')}
            onPress={goBack}
            style={styles.backButton}
          >
            <Text style={styles.backText}>{'<'}</Text>
          </Pressable>

          <View style={styles.titleBlock}>
            <Text style={styles.title}>{t('exercises.createTitle')}</Text>

            <Text style={styles.stepText}>
              {t('exercises.stepOf', { current: step + 1, total: STEP_COUNT })}
            </Text>
          </View>
        </View>

        <View style={styles.progressRow}>
          {stepLabels.map((label, index) => (
            <View
              key={label}
              style={[styles.progressTrack, index <= step && styles.progressActive]}
            />
          ))}
        </View>

        <View style={styles.stepLabels}>
          {stepLabels.map((label, index) => (
            <Text key={label} style={[styles.stepLabel, index <= step && styles.stepLabelActive]}>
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
            disabled={!canContinue() || state.isSaving}
            onPress={() => (step === STEP_COUNT - 1 ? void state.save() : goNext())}
            style={[
              styles.continueButton,
              (!canContinue() || state.isSaving) && styles.continueButtonDisabled,
            ]}
          >
            <Text style={styles.continueText}>
              {step === STEP_COUNT - 1 ? t('exercises.saveExercise') : `${t('exercises.continue')}`}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
};
