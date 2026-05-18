import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, TouchableOpacity, Text, Alert } from 'react-native';
import MapView, { Polyline, Marker, UrlTile } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

export default function MapScreen({ route, navigation }) {
  const { depart, destination, rideId, status } = route.params || {};
  
  const [trips, setTrips] = useState(null);
  const [prices, setPrices] = useState({ efficace: 0, moyen: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState(null);

  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => {
    if (depart && destination) {
        fetchTrips();
    }
  }, [depart, destination]);

  const fetchTrips = async () => {
    try {
        const url = `${API_URL}/api/calculate-trips?startName=${encodeURIComponent(depart)}&endName=${encodeURIComponent(destination)}&rideId=${rideId}`;
        const response = await fetch(url);
        const data = await response.json();
        
        console.log("📊 API Response:", data);  // ← AJOUTER
        
        if (data.success) {
            setTrips(data.routes);
            setPrices(data.prices);
            
            // 🔥 LOGS DE DÉBOGAGE
            console.log("🗺️ Efficace:", data.routes.efficace?.length, "points");
            console.log("🗺️ Moyen:", data.routes.moyen?.length, "points");
            console.log("💰 Prix:", data.prices);
        }
    } catch (e) {
        console.error("❌ Erreur:", e);
    } finally {
        setLoading(false);
    }
};

  const selectRoute = async (choice) => {
    try {
      const price = choice === 1 ? prices.efficace : prices.moyen;
      
      const res = await fetch(`${API_URL}/api/select-route`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          rideId: rideId, 
          choiceInt: choice,
          price: price
        })
      });
      
      const data = await res.json();
      if (data.success) {
        setSelectedRoute(choice);
        Alert.alert("✅ Itinéraire choisi", 
          `${choice === 1 ? 'Option Efficace' : 'Option Moyen'} - ${price} Ar`);
      }
    } catch (e) {
      Alert.alert("Erreur", "Impossible de choisir l'itinéraire");
    }
  };

  const showChoices = status === 'accepte' && !selectedRoute;

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: -18.9101,
          longitude: 47.5251,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
        mapType="none"
      >
        <UrlTile 
            urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png" 
            tileHttpServerHeaders={{ "User-Agent": "TaxiKo-App" }}
        />

        {trips && (
          <>
            {/* 🔥 LIGNE 1 : Option Moyen (Orange) */}
            {trips.moyen && (
              <Polyline 
                coordinates={trips.moyen} 
                strokeColor="#FFA500" 
                strokeWidth={5} 
              />
            )}
            
            {/* 🔥 LIGNE 2 : Option Efficace (Vert) */}
            {trips.efficace && (
              <Polyline 
                coordinates={trips.efficace} 
                strokeColor="#CCFF00" 
                strokeWidth={7} 
              />
            )}

            {trips.efficace && trips.efficace.length > 0 && (
                <>
                    <Marker coordinate={trips.efficace[0]} title="Départ" />
                    <Marker coordinate={trips.efficace[trips.efficace.length - 1]} title="Destination" pinColor="red" />
                </>
            )}
          </>
        )}
      </MapView>

      {/* 🔥 LÉGENDE DES DEUX LIGNES */}
      <View style={localStyles.legendContainer}>
        <View style={localStyles.legendItem}>
          <View style={[localStyles.legendLine, {backgroundColor: '#CCFF00'}]} />
          <Text style={localStyles.legendText}>Efficace</Text>
        </View>
        <View style={localStyles.legendItem}>
          <View style={[localStyles.legendLine, {backgroundColor: '#FFA500'}]} />
          <Text style={localStyles.legendText}>Moyen</Text>
        </View>
      </View>

      {/* BOUTONS DE CHOIX */}
      {showChoices && (
        <View style={localStyles.choiceContainer}>
          <TouchableOpacity 
            style={[localStyles.choiceBtn, {borderColor: '#CCFF00'}]} 
            onPress={() => selectRoute(1)}
          >
            <Text style={localStyles.choiceLabel}>OPTION EFFICACE</Text>
            <Text style={localStyles.choicePrice}>{prices.efficace} Ar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[localStyles.choiceBtn, {borderColor: '#FFA500'}]} 
            onPress={() => selectRoute(2)}
          >
            <Text style={localStyles.choiceLabel}>OPTION MOYEN</Text>
            <Text style={localStyles.choicePrice}>{prices.moyen} Ar</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {!showChoices && selectedRoute && (
        <View style={localStyles.infoBar}>
          <Text style={localStyles.infoText}>
            Itinéraire {selectedRoute === 1 ? 'Efficace' : 'Moyen'} choisi
          </Text>
        </View>
      )}
      
      {status === 'en_cours' && (
        <View style={[localStyles.infoBar, {backgroundColor: '#00AAFF33'}]}>
          <Text style={[localStyles.infoText, {color: '#00AAFF'}]}>
            🚕 Course en cours
          </Text>
        </View>
      )}

      <TouchableOpacity style={localStyles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="#CCFF00" />
      </TouchableOpacity>

      {loading && (
        <View style={[StyleSheet.absoluteFill, {justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.7)'}]}>
          <ActivityIndicator size="large" color="#CCFF00" />
        </View>
      )}
    </View>
  );
}

const localStyles = StyleSheet.create({
  // 🔥 LÉGENDE
  legendContainer: {
    position: 'absolute',
    top: 100,
    right: 15,
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  legendLine: {
    width: 25,
    height: 4,
    marginRight: 10,
    borderRadius: 2,
  },
  legendText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  
  choiceContainer: { 
    position: 'absolute', 
    bottom: 30, 
    left: 15, 
    right: 15, 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    gap: 10
  },
  choiceBtn: { 
    backgroundColor: '#1A1A1A', 
    flex: 1,
    padding: 15, 
    borderRadius: 12, 
    borderLeftWidth: 5, 
    borderWidth: 2,
    alignItems: 'center'
  },
  choiceLabel: { 
    color: '#888', 
    fontSize: 11, 
    fontWeight: 'bold', 
    textTransform: 'uppercase' 
  },
  choicePrice: { 
    color: '#FFF', 
    fontSize: 17, 
    fontWeight: 'bold', 
    marginTop: 5 
  },
  infoBar: {
    position: 'absolute',
    bottom: 30,
    left: 15,
    right: 15,
    backgroundColor: '#CCFF0033',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCFF00'
  },
  infoText: {
    color: '#CCFF00',
    fontWeight: 'bold',
    fontSize: 14
  },
  
  backButton: { 
    position: 'absolute', 
    top: 50, 
    left: 20, 
    backgroundColor: '#000', 
    padding: 10, 
    borderRadius: 30 
  }
});