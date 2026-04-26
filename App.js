import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

// Import de tes écrans
import UserTypeScreen from './screens/UserTypeScreen';
import AuthScreen from './screens/AuthScreen';
import HomeScreen from './screens/HomeScreen'; 
import MapScreen from './screens/MapScreen';

const Stack = createStackNavigator();

export default function AppContent() {
  return (
    <Stack.Navigator 
      initialRouteName="UserType"
      screenOptions={{ 
        headerShown: false,
        cardStyle: { backgroundColor: '#000' } // Garde le thème sombre de Taxi-Ko
      }}
    >
      <Stack.Screen name="UserType" component={UserTypeScreen} />
      <Stack.Screen name="Login" component={AuthScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Map" component={MapScreen} />
    </Stack.Navigator>
  );
}