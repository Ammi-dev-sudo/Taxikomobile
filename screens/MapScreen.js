import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import MapView, { Marker, UrlTile, Polyline } from 'react-native-maps';

export default function MapScreen({ navigation }) {
  // Coordonnées par défaut : Centre d'Antananarivo (Analakely)
  const [region, setRegion] = useState({
    latitude: -18.9101,
    longitude: 47.5251,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  // Pour stocker l'itinéraire (Dijkstra) plus tard
  const [routeCoordinates, setRouteCoordinates] = useState([]);

  return (
    <View style={styles.container}>
      {/* IMPORTANT: Pas de 'provider={PROVIDER_GOOGLE}' ici 
          pour rester sur la solution gratuite OpenStreetMap 
      */}
      <MapView
        style={styles.map}
        initialRegion={region}
        mapType="none" // On désactive la carte de base pour mettre nos tuiles gratuites
      >
        {/* Tuiles gratuites d'OpenStreetMap */}
        <UrlTile 
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          flipY={false}
        />

        {/* Marqueur de départ (Exemple: Analakely) */}
        <Marker
          coordinate={{ latitude: -18.9101, longitude: 47.5251 }}
          title="Point de départ"
          description="Analakely, Antananarivo"
          pinColor="#CCFF00"
        />

        {/* Tracé de l'itinéraire (S'affichera quand routeCoordinates sera rempli) */}
        <Polyline
          coordinates={routeCoordinates}
          strokeColor="#CCFF00"
          strokeWidth={4}
        />
      </MapView>

      {/* Interface superposée (Design 2035) */}
      <View style={styles.overlay}>
        <View style={styles.searchBar}>
          <Text style={styles.searchText}>Où allez-vous ? (Tana 2035)</Text>
        </View>

        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Retour</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomSheet}>
        <Text style={styles.sheetTitle}>Taxi-Ko Service</Text>
        <Text style={styles.sheetSubtitle}>Prêt pour votre trajet local</Text>
        <TouchableOpacity style={styles.requestButton}>
          <Text style={styles.requestText}>RECHERCHER UN TAXI</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  overlay: {
    position: 'absolute',
    top: 50,
    width: '100%',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  searchBar: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 15,
    borderRadius: 10,
    width: '100%',
    borderWidth: 1,
    borderColor: '#CCFF00',
  },
  searchText: {
    color: '#CCFF00',
    fontSize: 16,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginTop: 10,
    backgroundColor: '#000',
    padding: 8,
    borderRadius: 5,
  },
  backButtonText: {
    color: '#FFF',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 25,
    alignItems: 'center',
  },
  sheetTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  sheetSubtitle: {
    color: '#888',
    marginBottom: 20,
  },
  requestButton: {
    backgroundColor: '#CCFF00',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  requestText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  },
});