import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import styles from '../styles/screens/UserTypeStyles';

export default function UserTypeScreen({ navigation }) {
  return (
    
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        {/* Logo rétréci */}
        <Image 
          source={require('../../assets/images/Logo_taxiko.png')} 
          style={styles.logoSmall}
          resizeMode="contain"
        />
        {/* Texte de bienvenue plus fin et plus petit */}
        <Text style={styles.welcomeTextSmall}>Bienvenue sur TaxiKo</Text>
      </View>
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

