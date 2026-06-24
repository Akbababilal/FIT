import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import OnboardingScreen from './src/screens/OnboardingScreen';
import { useSettingsStore } from './src/store/settingsStore';

function Root() {
  const onboardingCompleted = useSettingsStore((s) => s.onboardingCompleted);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Store rehydration genellikle ~100ms'de tamamlanır
    const timer = setTimeout(() => setIsReady(true), 300);
    return () => clearTimeout(timer);
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#111" />
      </View>
    );
  }

  if (!onboardingCompleted) {
    return <OnboardingScreen />;
  }

  return <AppNavigator />;
}

export default function App() {
  return (
    <>
      <StatusBar style="dark" />
      <Root />
    </>
  );
}
