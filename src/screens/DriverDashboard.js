import React, { useState, useEffect } from "react";
import {
  FlatList,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Alert
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import styles from '../styles/screens/DriverDashboardStyles';

export default function DriverDashboard({ navigation }) {
  const [isOnline, setIsOnline] = useState(false);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [driverName, setDriverName] = useState("Chauffeur");
   const [totalRides, setTotalRides] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);

  const API_URL = "http://192.168.1.69:3000";
const loadStats = async () => {
    try {
        const email = await AsyncStorage.getItem('userEmail');
        if (!email) return;
        
        const response = await fetch(`${API_URL}/api/driver-stats/${email}`);
        const data = await response.json();
        
        if (data.success) {
            setTotalRides(data.totalRides || 0);
            setTotalEarnings(data.totalEarnings || 0);
            console.log("📊 Stats:", data);
        }
    } catch (e) {
        console.error("Erreur stats:", e);
    }
};
  useEffect(() => {
    loadProfile();
    loadStats();
    let interval;
    if (isOnline) {
      fetchRequests();
      interval = setInterval(fetchRequests, 5000); 
    } else {
      setRequests([]);
    }
    return () => clearInterval(interval);
  }, [isOnline]);

  const loadProfile = async () => {
    const name = await AsyncStorage.getItem('userName');
    if (name) setDriverName(name);
  };

  const fetchRequests = async () => {
    try {
      const email = await AsyncStorage.getItem('userEmail');
      const response = await fetch(`${API_URL}/api/driver-requests?email=${email}`);
      const data = await response.json();
      if (data.success) {
        setRequests(data.requests);
      }
    } catch (e) {
      console.error("Erreur de récupération:", e);
    }
  };

  const handleAction = async (item, action) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/ride-action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rideId: item.id, action })
      });
      
      const data = await response.json();
      
      if (data.success) {
        if (action === 'accept') {
          Alert.alert("✅ Course Acceptée", "Calcul de l'itinéraire en cours...");
          
          // On navigue vers la carte avec les données de l'item passé en paramètre
          navigation.navigate("Map", { 
              rideId: item.id,
              depart: item.lieu_depart,
              destination: item.destination 
          });
        }
        fetchRequests();
      } else {
        Alert.alert("Info", data.message || "Action impossible");
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Erreur", "Connexion au serveur impossible");
    } finally {
      setLoading(false);
    }
  };

  const renderRequest = ({ item }) => (
    <View style={styles.requestCard}>
      <View style={styles.requestHeader}>
        <Ionicons name="person-circle" size={40} color="#CCFF00" />
        <View style={{ marginLeft: 10 }}>
          <Text style={styles.userName}>{item.client_email ? item.client_email.split('@')[0] : "Client"}</Text>
          <Text style={styles.distanceText}>Nouveau passager</Text>
        </View>
        <Text style={styles.priceTag}>--- Ar</Text> 
      </View>

      <View style={styles.destinationRow}>
        <View style={styles.routeLine}>
            <Ionicons name="radio-button-on" size={16} color="#CCFF00" />
            <View style={styles.verticalLine} />
            <Ionicons name="location" size={16} color="#FF4444" />
        </View>
        <View style={styles.routeDetails}>
            <Text style={styles.routeText} numberOfLines={1}>De: {item.lieu_depart}</Text>
            <Text style={[styles.routeText, {marginTop: 8}]} numberOfLines={1}>Vers: {item.destination}</Text>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={styles.declineButton}
          onPress={() => handleAction(item, 'decline')}
        >
          <Text style={styles.declineText}>Refuser</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.acceptButton}
          onPress={() => handleAction(item, 'accept')}
        >
          <Text style={styles.acceptText}>Accepter & Voir Trajet</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Bonjour, {driverName}</Text>
          <Text style={styles.statusText}>
            {isOnline ? "EN LIGNE" : "HORS LIGNE"}
          </Text>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => navigation.navigate("DriverAccount")}
            style={styles.settingsButton}
          >
            <Ionicons name="settings-outline" size={28} color="#CCFF00" />
          </TouchableOpacity>
          <Switch
            trackColor={{ false: "#333", true: "#CCFF0033" }}
            thumbColor={isOnline ? "#CCFF00" : "#767577"}
            onValueChange={() => setIsOnline((prev) => !prev)}
            value={isOnline}
          />
        </View>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{totalRides}</Text>
          <Text style={styles.statLabel}>Courses</Text>
        </View>
        <View style={[styles.statBox, { borderLeftWidth: 1, borderRightWidth: 1, borderColor: "#333" }]}>
          <Text style={styles.statValue}>5.0</Text>
          <Text style={styles.statLabel}>Note</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{totalEarnings} Ar</Text>
          <Text style={styles.statLabel}>Ar Gagné</Text>
        </View>
      </View>

      <View style={styles.listSection}>
        <Text style={styles.sectionTitle}>Demandes de course
          
<TouchableOpacity 
    style={styles.menuItem} 
    onPress={() => navigation.navigate('DriverHistory')}
>
    <Ionicons name="list" size={30} color="#CCFF00" />
    <Text style={styles.menuText}>Gestion des Courses & Messages</Text>
</TouchableOpacity>
        </Text>

        {isOnline ? (
          <FlatList
            data={requests}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderRequest}
            contentContainerStyle={{ paddingBottom: 100 }}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <ActivityIndicator color="#CCFF00" size="small" />
                <Text style={styles.emptyText}>Recherche de passagers...</Text>
              </View>
            }
          />
        ) : (
          <View style={styles.offlineView}>
            <Ionicons name="moon" size={80} color="#1A1A1A" />
            <Text style={styles.offlineText}>
              Vous ne recevez aucune demande{"\n"}tant que vous êtes hors ligne.
            </Text>
          </View>
        )}
      </View>

      {loading && (
        <View style={localStyles.overlay}>
          <ActivityIndicator size="large" color="#CCFF00" />
        </View>
      )}
    </View>
  );
}

// Styles additionnels si nécessaires
const localStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000
  }
});