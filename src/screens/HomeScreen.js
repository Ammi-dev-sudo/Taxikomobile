import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  FlatList, 
  Image, 
  Alert, 
  ActivityIndicator,
  Modal,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import styles from '../styles/screens/HomeStyles';

const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
  const navigation = useNavigation();
  const [drivers, setDrivers] = useState([]);
  const [quartiers, setQuartiers] = useState([]);
  const [selectedDrivers, setSelectedDrivers] = useState([]); 
  const [loading, setLoading] = useState(true);
  
  const [depart, setDepart] = useState('');
  const [destination, setDestination] = useState('');

  // États pour contrôler la visibilité des listes
  const [showModal, setShowModal] = useState(false);
  const [modalTarget, setModalTarget] = useState(''); // 'depart' ou 'destination'

  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => { 
    fetchInitialData(); 
  }, []);

  const fetchInitialData = async () => {
    try {
      const [driversRes, quartiersRes] = await Promise.all([
        fetch(`${API_URL}/api/available-drivers`),
        fetch(`${API_URL}/api/quartiers`)
      ]);
      const driversData = await driversRes.json();
      const quartiersData = await quartiersRes.json();

      if (driversData.success) setDrivers(driversData.drivers);
      if (quartiersData.success) setQuartiers(quartiersData.list);
    } catch (e) { 
      console.error("Erreur:", e); 
    } finally { 
      setLoading(false); 
    }
  };

  const openPicker = (target) => {
    setModalTarget(target);
    setShowModal(true);
  };

  const selectQuartier = (name) => {
    if (modalTarget === 'depart') setDepart(name);
    else setDestination(name);
    setShowModal(false);
  };

  const handleBooking = async () => {
    if (!depart || !destination) return Alert.alert("Attention", "Veuillez choisir le trajet.");
    if (selectedDrivers.length === 0) return Alert.alert("Attention", "Sélectionnez un taxi.");

    try {
      const email = await AsyncStorage.getItem('userEmail');
      const res = await fetch(`${API_URL}/api/book-ride-multiple`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_email: email, driver_emails: selectedDrivers, depart, destination })
      });
      const data = await res.json();
      if (data.success) {
        Alert.alert("✅ Succès", "Demande envoyée !");
        setSelectedDrivers([]);
      }
    } catch (e) { Alert.alert("Erreur", "Serveur injoignable"); }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <View style={styles.headerRow}>
  <View style={styles.logoContainer}>
    {/* Remplace l'image par ton logo */}
    <Image
      source={require('../../assets/images/Logo_taxiko.png')}
      style={styles.logoImage}
      resizeMode="contain"
    />

    <Text style={styles.bigTitle}>Ho aiza ianao?</Text>
    <Text style={styles.smallSubtitle}>Réservez votre taxi rapidement</Text>
  </View>

  <TouchableOpacity
    style={styles.historyBtn}
    onPress={() => navigation.navigate('History')}
  >
    <Ionicons name="time-outline" size={18} color="#CCFF00" />
    <Text style={styles.historyBtnText}>Historique</Text>
  </TouchableOpacity>
</View>

        <View style={styles.searchBox}>
          {/* BOUTON DEPART */}
          <TouchableOpacity style={styles.inputRow} onPress={() => openPicker('depart')}>
            <Ionicons name="radio-button-on" size={18} color="#CCFF00" />
            <Text style={[styles.inputText, !depart && styles.placeholder]}>
              {depart || "Point de départ"}
            </Text>
            <Ionicons name="chevron-down" size={18} color="#555" />
          </TouchableOpacity>
          
          <View style={styles.line} />
          
          {/* BOUTON DESTINATION */}
          <TouchableOpacity style={styles.inputRow} onPress={() => openPicker('destination')}>
            <Ionicons name="location" size={18} color="#FF4444" />
            <Text style={[styles.inputText, !destination && styles.placeholder]}>
              {destination || "Point d'arrivée"}
            </Text>
            <Ionicons name="chevron-down" size={18} color="#555" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.sectionTitle}>CHAUFFEURS DISPONIBLES</Text>
      
      {loading ? <ActivityIndicator color="#CCFF00" /> : (
        <FlatList
          data={drivers}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.email}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const isSelected = selectedDrivers.includes(item.email);
            return (
              <TouchableOpacity 
                style={[styles.card, isSelected && styles.cardSelected]} 
                onPress={() => setSelectedDrivers(isSelected ? selectedDrivers.filter(e => e !== item.email) : [...selectedDrivers, item.email])}
              >
                <View style={styles.imageContainer}>
                  {item.vehicle_photo ? <Image source={{ uri: `${API_URL}${item.vehicle_photo}` }} style={styles.carImage} /> : <Ionicons name="car-sport" size={50} color={isSelected ? "#000" : "#CCFF00"} />}
                </View>
                <Text style={[styles.driverName, isSelected && styles.textSelected]}>{item.nom_complet}</Text>
                <Text style={[styles.plateText, isSelected && styles.textSelected]}>{item.license_plate}</Text>
              </TouchableOpacity>
            );
          }}
        />
      )}

      {/* MODAL POUR CHOISIR LES QUARTIERS */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sélectionner un quartier</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={quartiers}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.quartierItem} onPress={() => selectQuartier(item.nom)}>
                  <Ionicons name="map-outline" size={20} color="#CCFF00" />
                  <Text style={styles.textQuartier}>{item.nom}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {selectedDrivers.length > 0 && (
        <TouchableOpacity style={styles.mainBookBtn} onPress={handleBooking}>
          <Text style={styles.mainBookBtnText}>RESERVER ({selectedDrivers.length})</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

