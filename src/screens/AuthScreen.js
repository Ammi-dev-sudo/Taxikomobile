import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../hooks/useLanguage';
import styles from '../styles/screens/AuthStyles';

export default function AuthScreen({ route, navigation }) {
  const { role } = route.params;
  const { t, language } = useLanguage();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const getModeText = () => {
    if (role === 'client') {
      return t('clientMode');
    } else {
      return t('driverMode');
    }
  };

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert(t('error'), t('requiredFields'));
      return;
    }
    setLoading(true);

    const API_URL = "http://192.168.1.69:3000";
    const endpoint = isLogin ? "/api/login" : "/api/register";

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isLogin
            ? { email, password, role }
            : { nom: fullName, email, phone, password, role }
        ),
      });

      const result = await response.json();
      if (result.success) {
        Alert.alert("Succès", result.message);
        await AsyncStorage.setItem('userEmail', email);
        await AsyncStorage.setItem('appLanguage', language);
        navigation.replace(role === "client" ? "Home" : "DriverDashboard");
      } else {
        Alert.alert(t('error'), result.message);
      }
    } catch (error) {
      Alert.alert(t('error'), "Serveur Node.js injoignable");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.formContainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={28} color="#CCFF00" />
        </TouchableOpacity>
        <Image
          source={require('../../assets/images/Logo_taxiko.png')}
          style={styles.logoSmall}
          resizeMode="contain"
        />
        <Text style={styles.roleBadge}>{getModeText()}</Text>
        <Text style={styles.header}>
          {isLogin ? t('connexion') : t('createAccount')}
        </Text>

        {!isLogin && (
          <TextInput
            placeholder={t('fullName')}
            placeholderTextColor="#666"
            style={styles.input}
            onChangeText={setFullName}
          />
        )}

        <TextInput
          placeholder={t('email')}
          placeholderTextColor="#666"
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          onChangeText={setEmail}
        />

        {!isLogin && (
          <TextInput
            placeholder={t('phone')}
            placeholderTextColor="#666"
            style={styles.input}
            keyboardType="phone-pad"
            onChangeText={setPhone}
          />
        )}

        <TextInput
          placeholder={t('password')}
          placeholderTextColor="#666"
          style={styles.input}
          secureTextEntry
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={styles.mainButton}
          onPress={handleAuth}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.buttonText}>
              {isLogin ? t('login') : t('register')}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setIsLogin(!isLogin)}
          style={styles.switchButton}
        >
          <Text style={styles.switchText}>
            {isLogin ? t('newUser') : t('alreadyRegistered')}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

