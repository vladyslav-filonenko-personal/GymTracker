import React from 'react';

import { ActivityIndicator, Text, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { FlashList } from '@shopify/flash-list';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Exercise } from 'src/db/schema';
import { ExerciseCard } from 'src/features/exercises/components';

import { Header } from '../../../../shared/components/Header';
import { useExercisesListScreen } from './hooks';
import { useStyles } from './styles';

export const ExercisesListScreen = () => {
  const { t } = useTranslation();
  const { top: topInset, bottom: bottomInset } = useSafeAreaInsets();
  const { styles, colors } = useStyles({ topInset });
  const { exercises, isLoading } = useExercisesListScreen();
  const navigation = useNavigation();

  const onCreate = () => {
    navigation.navigate('App', {
      screen: 'Exercises',
      params: {
        screen: 'ExerciseCreate',
        params: {
          onSuccess: () => {},
          onCancel: () => {},
          id: '12355',
        },
      },
    });
  };

  const renderItem = ({ item }: { item: Exercise }) => (
    <ExerciseCard name={item.name} muscles={null} equipment={String(item.equipmentId ?? '')} />
  );

  const renderContent = () => {
    if (isLoading) {
      return <ActivityIndicator color={colors.accent.primary} style={styles.loader} />;
    }

    if (exercises.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('exercises.empty')}</Text>
        </View>
      );
    }

    const headerHeight = 60 + topInset;

    return (
      <FlashList
        automaticallyAdjustsScrollIndicatorInsets={false}
        scrollIndicatorInsets={{ top: headerHeight, bottom: bottomInset + 80 }}
        contentContainerStyle={{
          paddingTop: headerHeight,
          paddingBottom: bottomInset + 80,
        }}
        data={exercises}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
      />
    );
  };

  return (
    <View style={styles.container}>
      <Header title={t('exercises.title')} onAddPress={onCreate} />

      {renderContent()}
    </View>
  );
};
