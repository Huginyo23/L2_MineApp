import { Platform, Dimensions } from 'react-native';
import { OWNER } from './src/config';
import MineScreen from './src/screens/MineScreen';

console.log('[L2]', OWNER, Platform.OS, Math.round(Dimensions.get('window').width));

export default function App() {
  return <MineScreen />;
}
