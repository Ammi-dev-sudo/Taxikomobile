import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import styles from '../styles/screens/HistoryStyles';


export default function HistoryScreen() {
  const navigation = useNavigation();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('en_attente'); 

  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const email = await AsyncStorage.getItem('userEmail');
      const response = await fetch(`${API_URL}/api/user-history?email=${email}`);
      const data = await response.json();
      if (data.success) {
        setRides(data.rides);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredRides = rides.filter(ride => ride.statut === activeTab);

  const openChat = (ride) => {
    // Navigation vers la page Chat avec les paramètres nécessaires
    navigation.navigate('Chat', { 
      rideId: ride.id, 
      driverEmail: ride.driver_email,
      depart: ride.lieu_depart,
    destination: ride.destination
    });
  };

  const renderRideItem = ({ item }) => (
    <View style={styles.rideCard}>
      <View style={styles.rideInfo}>
        <Text style={styles.locationText}>📍 {item.lieu_depart}</Text>
        <Ionicons name="arrow-down" size={12} color="#555" style={{ marginLeft: 5 }} />
        <Text style={styles.locationText}>🏁 {item.destination}</Text>
        <Text style={styles.dateText}>Chauffeur : {item.driver_email}</Text>
      </View>

      {/* BOUTON MESSAGE : Uniquement pour les courses ACCEPTÉES */}
      {activeTab === 'accepte' && (
        <TouchableOpacity style={styles.chatBtn} onPress={() => openChat(item)}>
          <Ionicons name="chatbubble-ellipses" size={20} color="#000" />
          <Text style={styles.chatBtnText}>Message</Text>
        </TouchableOpacity>
      )}

      {/* BADGE POUR LES AUTRES ÉTATS */}
      {activeTab === 'termine' && (
        <View style={[styles.statusBadge, { borderColor: '#CCFF00' }]}>
          <Text style={[styles.statusText, { color: '#CCFF00' }]}>Terminé</Text>
        </View>
      )}

      {activeTab === 'annule' && (
        <View style={[styles.statusBadge, { borderColor: '#FF4444' }]}>
          <Text style={[styles.statusText, { color: '#FF4444' }]}>Annulé</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#CCFF00" />
        </TouchableOpacity>
        <Text style={styles.title}>Mes Courses</Text>
      </View>

      {/* SYSTÈME D'ONGLETS AVEC "ANNULÉ" */}
      <View style={styles.tabBar}>
        {['en_attente', 'accepte', 'termine', 'annule'].map((tab) => (
          <TouchableOpacity 
            key={tab}
            style={[styles.tabItem, activeTab === tab && styles.activeTabItem]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabLabel, activeTab === tab && styles.activeTabLabel]}>
              {tab === 'en_attente' ? 'Attente' : tab.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color="#CCFF00" size="large" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={filteredRides}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderRideItem}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={<Text style={styles.emptyText}>Aucune course dans cette catégorie.</Text>}
          onRefresh={fetchHistory}
          refreshing={loading}
        />
      )}
    </View>
  );
}

