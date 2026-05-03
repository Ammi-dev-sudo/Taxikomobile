import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Alert, ScrollView, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DriverAccountScreen({ navigation }) {
  // Données récupérées de la base
  const [userData, setUserData] = useState({ nom: '', email: '' });
  const [vehicleInfo, setVehicleInfo] = useState({ model: '', plate: '', photo: null });
  
  // États pour le formulaire de modification
  const [newModel, setNewModel] = useState('');
  const [newPlate, setNewPlate] = useState('');
  const [newPhoto, setNewPhoto] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // URL de ton serveur (à adapter avec ton IP locale)
  const API_BASE_URL = "http://192.168.1.69:3000";

  useEffect(() => {
    fetchDriverInfo();
  }, []);

  // RÉCUPÉRATION RÉELLE DES DONNÉES DEPUIS LA BASE
  const fetchDriverInfo = async () => {
    try {
      const email = await AsyncStorage.getItem('userEmail');
      if (!email) return navigation.replace('Auth');

      const response = await fetch(`${API_BASE_URL}/api/driver-info?email=${email}`);
      const result = await response.json();

      if (result.success) {
        // 1. Mise à jour du profil chauffeur
        setUserData({ 
          nom: result.data.nom_complet || "Chauffeur Taxi-Ko", 
          email: result.data.email 
        });

        // 2. Mise à jour des infos véhicule existantes
        setVehicleInfo({
          model: result.data.model || "Non défini",
          plate: result.data.license_plate || "N/A",
          photo: result.data.vehicle_photo ? `${API_BASE_URL}${result.data.vehicle_photo}` : null
        });

        // 3. Pré-remplir le formulaire pour faciliter la modification
        setNewModel(result.data.model || '');
        setNewPlate(result.data.license_plate || '');
      }
    } catch (e) {
      console.error("Erreur fetchDriverInfo:", e);
      Alert.alert("Erreur", "Impossible de charger les données du serveur.");
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return Alert.alert("Erreur", "Accès refusé");

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.7,
    });

    if (!result.canceled) {
      setNewPhoto(result.assets[0].uri);
    }
  };

  const handleUpdate = async () => {
    if (!newModel || !newPlate) return Alert.alert("Attention", "Veuillez remplir les champs");
    setUploading(true);

    const formData = new FormData();
    formData.append('email', userData.email);
    formData.append('model', newModel);
    formData.append('plate', newPlate);

    if (newPhoto) {
      const filename = newPhoto.split('/').pop();
      const type = `image/${filename.split('.').pop()}`;
      formData.append('photo', { uri: newPhoto, name: filename, type });
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/vehicle`, {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const res = await response.json();
      if (res.success) {
        Alert.alert("Succès", "Véhicule mis à jour avec succès !");
        fetchDriverInfo(); // Recharger les données pour actualiser l'affichage
      }
    } catch (e) {
      Alert.alert("Erreur", "Serveur injoignable");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#CCFF00" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#CCFF00" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profil Chauffeur</Text>
      </View>

      {/* CARTE INFO CHAUFFEUR & VÉHICULE ACTUEL */}
      <View style={styles.profileCard}>
        <View style={styles.avatarCircle}>
          <Ionicons name="person" size={40} color="#000" />
        </View>
        <View style={styles.profileTextContainer}>
          <Text style={styles.driverName}>{userData.nom}</Text>
          <Text style={styles.driverEmail}>{userData.email}</Text>
          <View style={styles.miniVehicleTag}>
            <Ionicons name="car-sport" size={14} color="#CCFF00" />
            <Text style={styles.miniVehicleText}>Actuel : {vehicleInfo.model} ({vehicleInfo.plate})</Text>
          </View>
        </View>
      </View>

      {/* AFFICHAGE DE LA PHOTO ACTUELLE DANS LA BASE */}
      {vehicleInfo.photo && (
        <View style={styles.currentPhotoContainer}>
          <Text style={styles.photoInfoLabel}>Photo actuelle :</Text>
          <Image source={{ uri: vehicleInfo.photo }} style={styles.currentVehicleImg} />
        </View>
      )}

      <View style={styles.divider} />

      {/* FORMULAIRE DE MODIFICATION */}
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>MODIFIER LES INFORMATIONS</Text>
        
        <TouchableOpacity style={styles.photoPicker} onPress={pickImage}>
          {newPhoto ? (
            <Image source={{ uri: newPhoto }} style={styles.previewImg} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="camera-reverse" size={30} color="#CCFF00" />
              <Text style={styles.photoText}>Changer la photo du véhicule</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Modèle du véhicule</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Ex: Toyota Sprinter" 
            placeholderTextColor="#444"
            value={newModel}
            onChangeText={setNewModel}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Numéro de Plaque</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Ex: 5678 TAA" 
            placeholderTextColor="#444"
            value={newPlate}
            onChangeText={setNewPlate}
          />
        </View>

        <TouchableOpacity style={styles.btnUpdate} onPress={handleUpdate} disabled={uploading}>
          {uploading ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>ENREGISTRER LES CHANGEMENTS</Text>}
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.btnLogout} 
        onPress={async () => {
          await AsyncStorage.removeItem('userEmail');
          navigation.reset({ index: 0, routes: [{ name: 'UserType' }] });
        }}
      >
        <Ionicons name="power" size={20} color="#FF4444" />
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: { paddingTop: 60, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginLeft: 15 },
  profileCard: { marginHorizontal: 20, backgroundColor: '#111', padding: 20, borderRadius: 20, flexDirection: 'row', alignItems: 'center' },
  avatarCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#CCFF00', justifyContent: 'center', alignItems: 'center' },
  profileTextContainer: { marginLeft: 20, flex: 1 },
  driverName: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  driverEmail: { color: '#666', fontSize: 14, marginBottom: 8 },
  miniVehicleTag: { flexDirection: 'row', alignItems: 'center' },
  miniVehicleText: { color: '#CCFF00', fontSize: 12, marginLeft: 5, fontWeight: '500' },
  currentPhotoContainer: { marginHorizontal: 20, marginTop: 15 },
  photoInfoLabel: { color: '#555', fontSize: 12, marginBottom: 8 },
  currentVehicleImg: { width: '100%', height: 120, borderRadius: 15, resizeMode: 'cover' },
  divider: { height: 1, backgroundColor: '#222', marginVertical: 25, marginHorizontal: 40 },
  formSection: { paddingHorizontal: 25 },
  sectionTitle: { color: '#CCFF00', fontSize: 12, fontWeight: '900', letterSpacing: 2, marginBottom: 20 },
  photoPicker: { width: '100%', height: 160, backgroundColor: '#0A0A0A', borderRadius: 15, borderStyle: 'dashed', borderWidth: 1, borderColor: '#333', justifyContent: 'center', alignItems: 'center', marginBottom: 25, overflow: 'hidden' },
  previewImg: { width: '100%', height: '100%' },
  photoPlaceholder: { alignItems: 'center' },
  photoText: { color: '#666', marginTop: 10, fontSize: 12 },
  inputGroup: { marginBottom: 20 },
  label: { color: '#555', fontSize: 12, marginBottom: 8, fontWeight: 'bold' },
  input: { backgroundColor: '#111', borderRadius: 12, padding: 15, color: '#FFF', borderWidth: 1, borderColor: '#222' },
  btnUpdate: { backgroundColor: '#CCFF00', padding: 20, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#000', fontWeight: '900', fontSize: 14 },
  btnLogout: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginVertical: 40 },
  logoutText: { color: '#FF4444', fontWeight: 'bold', marginLeft: 10 }
});