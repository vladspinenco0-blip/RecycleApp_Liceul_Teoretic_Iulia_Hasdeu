import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MainTabs from './src/navigation/MainTabs';
import LoginScreen from './src/screens/LoginScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import QRCodeScreen from './src/screens/QRCodeScreen';
import WellDoneScreen from './src/screens/WellDoneScreen';
import RewardsScreen from './src/screens/RewardsScreen';
import NearestPointsScreen from './src/screens/NearestPointsScreen';
import ShopsScreen from './src/screens/ShopsScreen';
import RecycledListScreen from './src/screens/RecycledListScreen';
import ScanScreen from './src/screens/ScanScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="QRCode" component={QRCodeScreen} />
        <Stack.Screen name="WellDone" component={WellDoneScreen} />
        <Stack.Screen name="Rewards" component={RewardsScreen} />
        <Stack.Screen name="NearestPoints" component={NearestPointsScreen} />
        <Stack.Screen name="Shops" component={ShopsScreen} />
        <Stack.Screen name="RecycledList" component={RecycledListScreen} />
        <Stack.Screen name="Scan" component={ScanScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
