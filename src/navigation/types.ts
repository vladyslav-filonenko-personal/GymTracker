import { RootStack } from './navigators';

type RootStackType = typeof RootStack;

declare module '@react-navigation/native' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface RootNavigator extends RootStackType {}
}
