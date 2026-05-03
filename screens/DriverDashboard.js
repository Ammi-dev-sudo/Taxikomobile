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

export default function DriverDashboard({ navigation }) {
  const [isOnline, setIsOnline] = useState(false);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [driverName, setDriverName] = useState("Chauffeur");

  const API_URL = "http://192.168.1.69:3000";

  // 1. Charger les données au montage et configurer le rafraîchissement
  useEffect(() => {
    loadProfile();
    let interval;
    if (isOnline) {
      fetchRequests();
      interval = setInterval(fetchRequests, 5000); // Polling toutes les 5s si en ligne
    } else {
      setRequests([]);
    }
    return () => clearInterval(interval);
  }, [isOnline]);

  const loadProfile = async () => {
    const name = await AsyncStorage.getItem('userName');
    if (name) setDriverName(name);
  };

  // 2. Récupérer les vraies demandes depuis le backend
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

  // 3. Gérer l'acceptation ou le refus
  const handleAction = async (rideId, action) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/ride-action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rideId, action })
      });
      
      const data = await response.json();
      
      if (data.success) {
        if (action === 'accept') {
          Alert.alert("✅ Course Acceptée", "Vous pouvez maintenant contacter le client.");
          navigation.navigate("Map", { rideId }); // Vers la carte
        }
        fetchRequests(); // Rafraîchir la liste
      }
    } catch (e) {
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
          <Text style={styles.userName}>{item.client_email.split('@')[0]}</Text>
          <Text style={styles.distanceText}>Nouveau client</Text>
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
          onPress={() => handleAction(item.id, 'decline')}
        >
          <Text style={styles.declineText}>Refuser</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.acceptButton}
          onPress={() => handleAction(item.id, 'accept')}
        >
          <Text style={styles.acceptText}>Accepter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header avec Statut */}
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

      {/* Statistiques */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>--</Text>
          <Text style={styles.statLabel}>Courses</Text>
        </View>
        <View style={[styles.statBox, { borderLeftWidth: 1, borderRightWidth: 1, borderColor: "#333" }]}>
          <Text style={styles.statValue}>5.0</Text>
          <Text style={styles.statLabel}>Note</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>0</Text>
          <Text style={styles.statLabel}>Ar Gagné</Text>
        </View>
      </View>

      {/* Liste des demandes */}
      <View style={styles.listSection}>
        <Text style={styles.sectionTitle}>Demandes réelles</Text>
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
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#CCFF00" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", paddingTop: 50 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, marginBottom: 25 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 15 },
  settingsButton: { padding: 5 },
  welcomeText: { color: "#888", fontSize: 14 },
  statusText: { color: "#FFF", fontSize: 24, fontWeight: "900" },
  statsContainer: { flexDirection: "row", backgroundColor: "#111", marginHorizontal: 20, borderRadius: 20, paddingVertical: 15, marginBottom: 25, borderWidth: 1, borderColor: "#222" },
  statBox: { flex: 1, alignItems: "center" },
  statValue: { color: "#CCFF00", fontSize: 18, fontWeight: "bold" },
  statLabel: { color: "#666", fontSize: 11 },
  listSection: { flex: 1, paddingHorizontal: 20 },
  sectionTitle: { color: "#FFF", fontSize: 16, fontWeight: "bold", marginBottom: 15, textTransform: 'uppercase', letterSpacing: 1 },
  requestCard: { backgroundColor: "#111", borderRadius: 20, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: "#222" },
  requestHeader: { flexDirection: "row", alignItems: "center" },
  userName: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
  distanceText: { color: "#CCFF00", fontSize: 12, fontWeight: '600' },
  priceTag: { marginLeft: "auto", color: "#FFF", fontSize: 16, fontWeight: "bold" },
  destinationRow: { flexDirection: "row", marginTop: 15, backgroundColor: "#000", padding: 12, borderRadius: 15 },
  routeLine: { alignItems: 'center', width: 20, justifyContent: 'center' },
  verticalLine: { width: 1, height: 20, backgroundColor: '#333', marginVertical: 2 },
  routeDetails: { flex: 1, marginLeft: 10 },
  routeText: { color: "#EEE", fontSize: 13 },
  actionButtons: { flexDirection: "row", marginTop: 15, gap: 10 },
  declineButton: { flex: 1, padding: 14, alignItems: "center" },
  declineText: { color: "#FF4444", fontWeight: 'bold' },
  acceptButton: { flex: 2, backgroundColor: "#CCFF00", padding: 14, borderRadius: 12, alignItems: "center" },
  acceptText: { color: "#000", fontWeight: "900" },
  offlineView: { flex: 1, justifyContent: "center", alignItems: "center", marginBottom: 100 },
  offlineText: { color: "#444", textAlign: "center", marginTop: 20, fontSize: 15, lineHeight: 22 },
  emptyContainer: { alignItems: 'center', marginTop: 40 },
  emptyText: { color: '#444', marginTop: 10 },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' }
});