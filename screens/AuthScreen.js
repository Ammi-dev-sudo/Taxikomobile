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
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AuthScreen({ route, navigation }) {
  const { role } = route.params; // Récupère 'client' ou 'chauffeur'
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  // États pour les champs du formulaire
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert("Erreur", "Champs requis");
      return;
    }
    setLoading(true);

    // ADRESSE IP DU SERVEUR NODE
    const API_URL = "http://192.168.1.69:3000"; // Vérifiez votre IP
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
        navigation.replace(role === "client" ? "Home" : "DriverDashboard");
      } else {
        Alert.alert("Échec", result.message);
      }
    } catch (error) {
      Alert.alert("Erreur", "Serveur Node.js injoignable");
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
        <Text style={styles.roleBadge}>{role.toUpperCase()} MODE</Text>
        <Text style={styles.header}>
          {isLogin ? "Connexion" : "Créer un compte"}
        </Text>

        {!isLogin && (
          <TextInput
            placeholder="Nom complet"
            placeholderTextColor="#666"
            style={styles.input}
            onChangeText={setFullName}
          />
        )}

        <TextInput
          placeholder="Email"
          placeholderTextColor="#666"
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          onChangeText={setEmail}
        />

        {!isLogin && (
          <TextInput
            placeholder="Téléphone"
            placeholderTextColor="#666"
            style={styles.input}
            keyboardType="phone-pad"
            onChangeText={setPhone}
          />
        )}

        <TextInput
          placeholder="Mot de passe"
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
              {isLogin ? "Se connecter" : "S'inscrire"}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setIsLogin(!isLogin)}
          style={styles.switchButton}
        >
          <Text style={styles.switchText}>
            {isLogin
              ? "Nouveau ici ? Créez un compte"
              : "Déjà inscrit ? Connectez-vous"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  formContainer: { flex: 1, justifyContent: "center", padding: 30 },
  roleBadge: {
    color: "#CCFF00",
    fontWeight: "bold",
    letterSpacing: 2,
    marginBottom: 5,
  },
  header: { color: "#FFF", fontSize: 36, fontWeight: "bold", marginBottom: 30 },
  input: {
    backgroundColor: "#1A1A1A",
    color: "#FFF",
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#333",
  },
  mainButton: {
    backgroundColor: "#CCFF00",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    height: 60,
    justifyContent: "center",
  },
  buttonText: { color: "#000", fontSize: 18, fontWeight: "bold" },
  switchButton: { marginTop: 25, alignItems: "center" },
  switchText: { color: "#888", fontSize: 14 },
});
