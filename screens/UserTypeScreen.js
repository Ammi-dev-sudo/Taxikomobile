import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function UserTypeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenue sur Taxi-Ko</Text>
      <Text style={styles.subtitle}>Choisissez votre mode d'utilisation pour 2035</Text>

      <View style={styles.cardContainer}>
        {/* Mode Client */}
        <TouchableOpacity 
          style={styles.modeCard} 
          onPress={() => navigation.navigate('Login', { role: 'client' })}
        >
          <MaterialCommunityIcons name="account" size={50} color="#CCFF00" />
          <Text style={styles.modeText}>Je suis un Passager</Text>
        </TouchableOpacity>

        {/* Mode Chauffeur */}
        <TouchableOpacity 
          style={styles.modeCard} 
          onPress={() => navigation.navigate('Login', { role: 'chauffeur' })}
        >
          <MaterialCommunityIcons name="steering" size={50} color="#CCFF00" />
          <Text style={styles.modeText}>Je suis un Chauffeur</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { color: '#FFF', fontSize: 32, fontWeight: 'bold', marginBottom: 10 },
  subtitle: { color: '#888', fontSize: 16, textAlign: 'center', marginBottom: 40 },
  cardContainer: { width: '100%', gap: 20 },
  modeCard: { 
    backgroundColor: '#1A1A1A', 
    padding: 30, 
    borderRadius: 20, 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#333' 
  },
  modeText: { color: '#FFF', fontSize: 18, fontWeight: '600', marginTop: 10 }
});