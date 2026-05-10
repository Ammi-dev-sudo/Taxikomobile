import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, TouchableOpacity, Text } from 'react-native';
import MapView, { Polyline, Marker, UrlTile } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

export default function MapScreen({ route, navigation }) {
  const { depart, destination, rideId } = route.params || {};
  
  const [trips, setTrips] = useState(null);
  const [prices, setPrices] = useState({ efficace: 0, moyen: 0 });
  const [loading, setLoading] = useState(true);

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
      
      if (data.success) {
        setTrips(data.routes);
        if (data.prices) setPrices(data.prices);
      }
    } catch (e) {
      console.error("Erreur calcul itinéraires:", e);
    } finally {
      setLoading(false);
    }
  };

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
            {trips.moyen && <Polyline coordinates={trips.moyen} strokeColor="#FFA500" strokeWidth={5} />}
            {trips.efficace && <Polyline coordinates={trips.efficace} strokeColor="#CCFF00" strokeWidth={7} />}

            {trips.efficace && trips.efficace.length > 0 && (
                <>
                    <Marker coordinate={trips.efficace[0]} title="Départ" />
                    <Marker coordinate={trips.efficace[trips.efficace.length - 1]} title="Destination" pinColor="red" />
                </>
            )}
          </>
        )}
      </MapView>

      {!loading && prices.efficace > 0 && (
        <View style={localStyles.priceContainer}>
          <TouchableOpacity style={[localStyles.priceCard, { borderLeftColor: '#CCFF00' }]}>
            <Text style={localStyles.priceLabel}>Rapide (Efficace)</Text>
            <Text style={localStyles.priceValue}>{prices.efficace} Ar</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[localStyles.priceCard, { borderLeftColor: '#FFA500' }]}>
            <Text style={localStyles.priceLabel}>Alternatif</Text>
            <Text style={localStyles.priceValue}>{prices.moyen} Ar</Text>
          </TouchableOpacity>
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
  priceContainer: { position: 'absolute', bottom: 30, left: 15, right: 15, flexDirection: 'row', justifyContent: 'space-between' },
  priceCard: { backgroundColor: '#1A1A1A', width: '48%', padding: 15, borderRadius: 12, borderLeftWidth: 5, elevation: 10 },
  priceLabel: { color: '#888', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  priceValue: { color: '#FFF', fontSize: 17, fontWeight: 'bold', marginTop: 5 },
  backButton: { position: 'absolute', top: 50, left: 20, backgroundColor: '#000', padding: 10, borderRadius: 30 }
});