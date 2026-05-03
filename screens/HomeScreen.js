import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  Image, 
  Alert, 
  ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

export default function HomeScreen() {
  const navigation = useNavigation();
  const [drivers, setDrivers] = useState([]);
  const [selectedDrivers, setSelectedDrivers] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [depart, setDepart] = useState('');
  const [destination, setDestination] = useState('');

  const API_URL = "http://192.168.1.69:3000"; // Vérifie bien ton IP locale

  useEffect(() => { 
    fetchDrivers(); 
  }, []);

  const fetchDrivers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/available-drivers`);
      const data = await response.json();
      if (data.success) setDrivers(data.drivers);
    } catch (e) { 
      console.error("Erreur de récupération des chauffeurs:", e); 
    } finally { 
      setLoading(false); 
    }
  };

  const toggleSelectDriver = (email) => {
    if (selectedDrivers.includes(email)) {
      setSelectedDrivers(selectedDrivers.filter(e => e !== email));
    } else {
      setSelectedDrivers([...selectedDrivers, email]);
    }
  };

  const handleDirectBooking = async () => {
    if (!depart || !destination) {
      return Alert.alert("Attention", "Veuillez indiquer votre trajet.");
    }

    try {
      const clientEmail = await AsyncStorage.getItem('userEmail');
      const response = await fetch(`${API_URL}/api/book-ride-multiple`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_email: clientEmail,
          driver_emails: selectedDrivers,
          depart,
          destination
        })
      });

      const res = await response.json();

      if (res.success) {
        Alert.alert("✅ Envoyé", `Demande transmise à ${selectedDrivers.length} chauffeur(s).`);
        setSelectedDrivers([]);
        setDepart('');
        setDestination('');
      } else {
        Alert.alert("Erreur", "Le serveur n'a pas pu traiter la demande.");
      }
    } catch (e) { 
      Alert.alert("Erreur", "Connexion au serveur échouée"); 
    }
  };

  const renderDriverCard = ({ item }) => {
    const isSelected = selectedDrivers.includes(item.email);
    return (
      <TouchableOpacity 
        style={[styles.card, isSelected && styles.cardSelected]} 
        onPress={() => toggleSelectDriver(item.email)}
        activeOpacity={0.8}
      >
        <View style={styles.imageContainer}>
          {item.vehicle_photo ? (
            <Image source={{ uri: `${API_URL}${item.vehicle_photo}` }} style={styles.carImage} />
          ) : (
            <View style={styles.placeholderImg}>
              <Ionicons name="car-sport" size={60} color={isSelected ? "#000" : "#CCFF00"} />
            </View>
          )}
          {isSelected && (
            <View style={styles.checkBadge}>
              <Ionicons name="checkmark-circle" size={28} color="#000" />
            </View>
          )}
        </View>

        <View style={styles.infoContainer}>
          <Text style={[styles.driverName, isSelected && styles.textSelected]}>{item.nom_complet}</Text>
          <Text style={[styles.vehicleDetails, isSelected && styles.textSelected]}>{item.model}</Text>
          <View style={[styles.plateBadge, isSelected && styles.plateBadgeSelected]}>
            <Text style={[styles.plateText, isSelected && styles.plateTextSelected]}>{item.license_plate}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        {/* LOGO ET BOUTON HISTORIQUE */}
        <View style={styles.headerRow}>
          <Text style={styles.logo}>Taxi-Ko</Text>
          <TouchableOpacity 
            style={styles.historyBtn} 
            onPress={() => navigation.navigate('History')}
          >
            <Ionicons name="time-outline" size={20} color="#CCFF00" />
            <Text style={styles.historyBtnText}>Historique</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <View style={styles.inputRow}>
            <Ionicons name="radio-button-on" size={18} color="#CCFF00" />
            <TextInput 
                style={styles.input} 
                placeholder="Point de départ" 
                placeholderTextColor="#555" 
                value={depart} 
                onChangeText={setDepart} 
            />
          </View>
          <View style={styles.line} />
          <View style={styles.inputRow}>
            <Ionicons name="location" size={18} color="#CCFF00" />
            <TextInput 
                style={styles.input} 
                placeholder="Destination" 
                placeholderTextColor="#555" 
                value={destination} 
                onChangeText={setDestination} 
            />
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Choisissez vos taxis :</Text>

      {loading ? (
        <ActivityIndicator color="#CCFF00" size="large" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={drivers}
          renderItem={renderDriverCard}
          keyExtractor={(item) => item.email}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}

      {selectedDrivers.length > 0 && (
        <TouchableOpacity style={styles.mainBookBtn} onPress={handleDirectBooking}>
          <Text style={styles.mainBookBtnText}>RESERVER MAINTENANT ({selectedDrivers.length})</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  topSection: { padding: 20, paddingTop: 60 },
  headerRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 25 
  },
  logo: { color: '#FFF', fontSize: 32, fontWeight: '900' },
  historyBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#111', 
    paddingVertical: 8, 
    paddingHorizontal: 15, 
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#222'
  },
  historyBtnText: { color: '#CCFF00', marginLeft: 8, fontWeight: 'bold', fontSize: 13 },
  
  searchBox: { backgroundColor: '#111', borderRadius: 20, padding: 10, borderWidth: 1, borderColor: '#222' },
  inputRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 },
  input: { color: '#FFF', padding: 12, fontSize: 15, flex: 1 },
  line: { height: 1, backgroundColor: '#222', marginVertical: 5, marginHorizontal: 40 },
  
  sectionTitle: { color: '#CCFF00', marginLeft: 25, marginBottom: 15, fontSize: 13, fontWeight: '900' },
  listContent: { paddingLeft: 20, paddingRight: 20, height: 300 },

  card: { width: 220, backgroundColor: '#111', borderRadius: 35, marginRight: 15, overflow: 'hidden', borderWidth: 1, borderColor: '#222', height: 280 },
  cardSelected: { backgroundColor: '#CCFF00', borderColor: '#CCFF00' },
  imageContainer: { width: '100%', height: 150, backgroundColor: '#050505' },
  carImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholderImg: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  checkBadge: { position: 'absolute', top: 15, right: 15 },

  infoContainer: { padding: 18, flex: 1, justifyContent: 'space-between' },
  driverName: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  textSelected: { color: '#000' },
  vehicleDetails: { color: '#666', fontSize: 13 },
  
  plateBadge: { backgroundColor: '#222', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, alignSelf: 'flex-start' },
  plateBadgeSelected: { backgroundColor: '#000' },
  plateText: { color: '#CCFF00', fontSize: 11, fontWeight: 'bold' },
  plateTextSelected: { color: '#CCFF00' },

  mainBookBtn: { 
    position: 'absolute', 
    bottom: 40, 
    left: 20, 
    right: 20, 
    backgroundColor: '#CCFF00', 
    padding: 22, 
    borderRadius: 25, 
    alignItems: 'center',
    elevation: 10
  },
  mainBookBtnText: { color: '#000', fontWeight: '900', fontSize: 16 }
});