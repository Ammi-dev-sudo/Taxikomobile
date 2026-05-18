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
  Dimensions,
  TextInput
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import styles from '../styles/screens/HomeStyles';

const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
  const navigation = useNavigation();
  const [drivers, setDrivers] = useState([]);
  const [filteredQuartiers, setFilteredQuartiers] = useState([]); // Résultats retournés par le Trie du serveur
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDrivers, setSelectedDrivers] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  
  const [depart, setDepart] = useState('');
  const [destination, setDestination] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [modalTarget, setModalTarget] = useState(''); // 'depart' ou 'destination'

  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => { 
    fetchDrivers(); 
  }, []);

  const fetchDrivers = async () => {
    try {
      const res = await fetch(`${API_URL}/api/available-drivers`);
      const driversData = await res.json();
      if (driversData.success) setDrivers(driversData.drivers);
    } catch (e) { 
      console.error("Erreur drivers:", e); 
    } finally { 
      setLoading(false); 
    }
  };

  // Interroge l'API Trie du backend lors de la saisie textuelle
  const handleSearchTextChange = async (text) => {
    setSearchQuery(text);
    if (text.trim() === '') {
      setFilteredQuartiers([]);
      return;
    }

    setSearchLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/quartiers/search?q=${encodeURIComponent(text)}`);
      const data = await res.json();
      if (data.success) {
        setFilteredQuartiers(data.results);
      }
    } catch (e) {
      console.log("Erreur recherche Trie backend:", e);
    } finally {
      setSearchLoading(false);
    }
  };

  const openPicker = (target) => {
    setModalTarget(target);
    setSearchQuery('');
    setFilteredQuartiers([]); // Commencer vide pour inciter la saisie rapide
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

  const handleLogout = async () => {
    Alert.alert("Déconnexion", "Hivoaka ny kaontinao ve ianao?", [
      { text: "Tsia" },
      { text: "Eny", onPress: async () => {
          await AsyncStorage.clear();
          navigation.replace("Login");
      }}
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <View style={styles.headerRow}>
          <View style={styles.logoContainer}>
            <Image
              source={require('../../assets/images/Logo_taxiko.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text style={styles.bigTitle}>Ho aiza ianao?</Text>
            <Text style={styles.smallSubtitle}>Réservez votre taxi rapidement</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', position: 'absolute', right: 0, top: 10 }}>
            <TouchableOpacity
              style={{ padding: 10, backgroundColor: '#1A1A1A', borderRadius: 25, marginRight: 10, borderWidth: 1, borderColor: '#333' }}
              onPress={() => navigation.navigate('History')}
            >
              <Ionicons name="time-outline" size={22} color="#CCFF00" />
            </TouchableOpacity>

            <TouchableOpacity
              style={{ padding: 10, backgroundColor: '#1A1A1A', borderRadius: 25, borderWidth: 1, borderColor: '#333' }}
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={22} color="#FF4444" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchBox}>
          <TouchableOpacity style={styles.inputRow} onPress={() => openPicker('depart')}>
            <Ionicons name="radio-button-on" size={18} color="#CCFF00" />
            <Text style={[styles.inputText, !depart && styles.placeholder]}>
              {depart || "Point de départ"}
            </Text>
            <Ionicons name="chevron-down" size={18} color="#555" />
          </TouchableOpacity>
          
          <View style={styles.line} />
          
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

      {/* MODAL DE SELECTION DES LIEUX - TRIE CENTRALISÉ SUR LE BACKEND */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {modalTarget === 'depart' ? "Lieu de départ" : "Lieu d'arrivée"}
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            {/* INPUT DE RECHERCHE RAPIDE TEXTUELLE */}
            <View style={{ flexDirection: 'row', backgroundColor: '#1A1A1A', margin: 15, borderRadius: 8, alignItems: 'center', paddingHorizontal: 10, borderWidth: 1, borderColor: '#333' }}>
              <Ionicons name="search" size={18} color="#CCFF00" style={{ marginRight: 8 }} />
              <TextInput
                style={{ flex: 1, color: '#FFF', height: 45, fontSize: 16 }}
                placeholder="Fiditry ny toerana (Saisie rapide)..."
                placeholderTextColor="#666"
                value={searchQuery}
                onChangeText={handleSearchTextChange}
                autoCorrect={false}
              />
              {searchLoading && <ActivityIndicator color="#CCFF00" style={{ marginRight: 5 }} />}
              {searchQuery.length > 0 && !searchLoading && (
                <TouchableOpacity onPress={() => handleSearchTextChange('')}>
                  <Ionicons name="close-circle" size={18} color="#666" />
                </TouchableOpacity>
              )}
            </View>

            <FlatList
              data={filteredQuartiers}
              keyExtractor={(item) => item.id.toString()}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.quartierItem} onPress={() => selectQuartier(item.nom)}>
                  <Ionicons name="map-outline" size={20} color="#CCFF00" />
                  <Text style={styles.textQuartier}>{item.nom}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={() => (
                <View style={{ alignItems: 'center', marginTop: 30, paddingHorizontal: 20 }}>
                  <Text style={{ color: '#555', fontSize: 15, textAlign: 'center' }}>
                    {searchQuery.trim() === '' ? "Manomboha manoratra fitadiavana toerana..." : "Tsy misy toerana mifanaraka amin'izany."}
                  </Text>
                </View>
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