import React from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLanguage } from '../hooks/useLanguage';
import styles from '../styles/screens/UserTypeStyles';

export default function UserTypeScreen({ navigation }) {
  const { language, changeLanguage, t } = useLanguage();

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer} style={styles.container}>
      <View style={styles.languageContainer}>
        <TouchableOpacity
          style={[
            styles.languageButton,
            language === 'fr' && styles.languageButtonActive
          ]}
          onPress={() => changeLanguage('fr')}
        >
          <Text style={[
            styles.languageButtonText,
            language === 'fr' && styles.languageButtonTextActive
          ]}>
            {t('langFr')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.languageButton,
            language === 'mg' && styles.languageButtonActive
          ]}
          onPress={() => changeLanguage('mg')}
        >
          <Text style={[
            styles.languageButtonText,
            language === 'mg' && styles.languageButtonTextActive
          ]}>
            {t('langMg')}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.logoContainer}>
        <Image
          source={require('../../assets/images/Logo_taxiko.png')}
          style={styles.logoSmall}
          resizeMode="contain"
        />
        <Text style={styles.welcomeTextSmall}>{t('welcome')}</Text>
      </View>
      <Text style={styles.subtitle}>{t('subtitle')}</Text>

      <View style={styles.cardContainer}>
        <TouchableOpacity
          style={styles.modeCard}
          onPress={() => navigation.navigate('Login', { role: 'client' })}
        >
          <MaterialCommunityIcons name="account" size={45} color="#CCFF00" />
          <Text style={styles.modeText}>{t('passenger')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.modeCard}
          onPress={() => navigation.navigate('Login', { role: 'chauffeur' })}
        >
          <MaterialCommunityIcons name="steering" size={45} color="#CCFF00" />
          <Text style={styles.modeText}>{t('driver')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

