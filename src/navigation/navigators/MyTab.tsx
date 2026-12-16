// import React from 'react';
//
// import { View } from 'react-native';
//
// import { LiquidGlassView } from '@callstack/liquid-glass';
// import { PlatformPressable, Text } from '@react-navigation/elements';
// import { useLinkBuilder } from '@react-navigation/native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
//
// import { ExercisesIcon, SettingsIcon, WorkoutsIcon } from '../../shared/icons';
// import { useStyles } from './smyTabstyles.ts';
//
// export const MyTabBar = ({ state, descriptors, navigation }) => {
//   const { styles } = useStyles();
//   const { buildHref } = useLinkBuilder();
//   const { bottom: bottomInset } = useSafeAreaInsets();
//
//   return (
//     <View style={[styles.container, { paddingBottom: bottomInset }]}>
//       <LiquidGlassView
//         style={styles.tabContainer}
//         effect="regular"
//         //tintColor={'rgba(168, 217, 0, 0.5)'}
//       >
//         {state.routes.map((route, index) => {
//           const { options } = descriptors[route.key];
//           const label =
//             options.tabBarLabel !== undefined
//               ? options.tabBarLabel
//               : options.title !== undefined
//                 ? options.title
//                 : route.name;
//
//           const isFocused = state.index === index;
//
//           const onPress = () => {
//             const event = navigation.emit({
//               type: 'tabPress',
//               target: route.key,
//               canPreventDefault: true,
//             });
//
//             if (!isFocused && !event.defaultPrevented) {
//               navigation.navigate(route.name, route.params);
//             }
//           };
//           const Icon = mapTabIcons[route.name];
//
//           const onLongPress = () => {
//             navigation.emit({
//               type: 'tabLongPress',
//               target: route.key,
//             });
//           };
//
//           return (
//             <PlatformPressable
//               style={[styles.tab, isFocused && styles.tabFocused]}
//               key={route.key}
//               href={buildHref(route.name, route.params)}
//               accessibilityState={isFocused ? { selected: true } : {}}
//               accessibilityLabel={options.tabBarAccessibilityLabel}
//               testID={options.tabBarButtonTestID}
//               onPress={onPress}
//               onLongPress={onLongPress}
//             >
//               <Icon width={24} height={24} color={isFocused ? '#C8FF00' : 'white'} />
//
//               <Text style={[styles.label, { color: isFocused ? '#C8FF00' : 'white' }]}>
//                 {label}
//               </Text>
//             </PlatformPressable>
//           );
//         })}
//       </LiquidGlassView>
//     </View>
//   );
// };
//
// const mapTabIcons = {
//   Workouts: WorkoutsIcon,
//   Exercises: ExercisesIcon,
//   Settings: SettingsIcon,
// };
