import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

// Import de tes écrans
import UserTypeScreen from './screens/UserTypeScreen';
import AuthScreen from './screens/AuthScreen';
import HomeScreen from './screens/HomeScreen'; 
import MapScreen from './screens/MapScreen';
import DriverAccountScreen from './screens/DriverAccountScreen';
// AJOUTE CET IMPORT :
import DriverDashboard from './screens/DriverDashboard'; 
import HistoryScreen from './screens/HistoryScreen'; // Importe ta nouvelle page
import ChatScreen from './screens/ChatScreen';       // Importe ta page de chat
const Stack = createStackNavigator();

export default function AppContent() {
  return (
    <Stack.Navigator 
      initialRouteName="UserType"
      screenOptions={{ 
        headerShown: false,
        cardStyle: { backgroundColor: '#000' }
      }}
    >
      <Stack.Screen name="UserType" component={UserTypeScreen} />
      <Stack.Screen name="Login" component={AuthScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Map" component={MapScreen} />
      <Stack.Screen name="DriverAccount" component={DriverAccountScreen} />
      {/* AJOUTE CETTE LIGNE : */}
      <Stack.Screen name="DriverDashboard" component={DriverDashboard} />
      <Stack.Screen name="History" component={HistoryScreen} /> 
        <Stack.Screen name="Chat" component={ChatScreen} />
      
    </Stack.Navigator>
  );
}