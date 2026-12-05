import { Redirect } from 'expo-router';
import { useGame } from '@/store/game';

export default function Index() {
  const enlisted = useGame((s) => s.enlisted);
  return <Redirect href={enlisted ? '/(tabs)' : '/onboarding'} />;
}
