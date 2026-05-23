import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { LanguageProvider } from './src/context/LanguageContext';

// Import de tes écrans
import UserTypeScreen from './src/screens/UserTypeScreen';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import MapScreen from './src/screens/MapScreen';
import DriverAccountScreen from './src/screens/DriverAccountScreen';
import DriverDashboard from './src/screens/DriverDashboard';
import HistoryScreen from './src/screens/HistoryScreen';
import ChatScreen from './src/screens/ChatScreen';
import DriverHistoryScreen from './src/screens/DriverHistoryScreen';
import DriverChatScreen from './src/screens/DriverChatScreen';

const Stack = createStackNavigator();

function AppContent() {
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
      <Stack.Screen name="DriverDashboard" component={DriverDashboard} />
      <Stack.Screen name="History" component={HistoryScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="DriverHistory" component={DriverHistoryScreen} />
      <Stack.Screen name="DriverChat" component={DriverChatScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}