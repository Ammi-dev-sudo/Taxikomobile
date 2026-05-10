import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Alert, ScrollView, Image, ActivityIndicator, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import styles from '../styles/screens/AccountStyles';

const { width } = Dimensions.get('window');

export default function DriverAccountScreen({ navigation }) {
  const [userData, setUserData] = useState({ nom: '', email: '' });
  const [vehicleInfo, setVehicleInfo] = useState({ model: '', plate: '', photo: null });
  
  const [newModel, setNewModel] = useState('');
  const [newPlate, setNewPlate] = useState('');
  const [newPhoto, setNewPhoto] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const API_BASE_URL = "http://192.168.1.69:3000";

  useEffect(() => {
    fetchDriverInfo();
  }, []);

  const fetchDriverInfo = async () => {
    try {
      const email = await AsyncStorage.getItem('userEmail');
      if (!email) return navigation.replace('Auth');

      const response = await fetch(`${API_BASE_URL}/api/driver-info?email=${email}`);
      const result = await response.json();

      if (result.success && result.data) {
        setUserData({ 
          nom: result.data.nom_complet, 
          email: result.data.email 
        });
        setVehicleInfo({
          model: result.data.model,
          plate: result.data.license_plate,
          photo: result.data.vehicle_photo // URL relative venant du serveur
        });
        setNewModel(result.data.model || '');
        setNewPlate(result.data.license_plate || '');
      } else {
        Alert.alert("Erreur", "Profil chauffeur introuvable.");
      }
    } catch (e) {
      Alert.alert("Erreur", "Serveur injoignable.");
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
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
    if (!newModel || !newPlate) return Alert.alert("Erreur", "Veuillez remplir les champs");
    
    setUploading(true);
    try {
      const email = await AsyncStorage.getItem('userEmail');
      const formData = new FormData();
      formData.append('email', email);
      formData.append('model', newModel);
      formData.append('license_plate', newPlate);

      if (newPhoto) {
        const filename = newPhoto.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;
        formData.append('photo', { uri: newPhoto, name: filename, type });
      }

      const response = await fetch(`${API_BASE_URL}/api/update-vehicle`, {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const resJson = await response.json();
      if (resJson.success) {
        Alert.alert("Succès", "Informations mises à jour !");
        setNewPhoto(null);
        fetchDriverInfo(); 
      }
    } catch (e) {
      Alert.alert("Erreur", "Échec de la mise à jour.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) return (
    <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
      <ActivityIndicator color="#CCFF00" size="large" />
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }}>
      {/* HEADER */}
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 25, paddingTop: 50 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#CCFF00" />
        </TouchableOpacity>
        <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', marginLeft: 15 }}>Mon Compte</Text>
      </View>

      {/* PROFIL */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 25, marginBottom: 20 }}>
        <View style={{ backgroundColor: '#1A1A1A', padding: 15, borderRadius: 50, marginRight: 15 }}>
          <Ionicons name="person" size={30} color="#CCFF00" />
        </View>
        <View>
          <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' }}>{userData.nom}</Text>
          <Text style={{ color: '#888', fontSize: 14 }}>{userData.email}</Text>
        </View>
      </View>

      <View style={{ height: 1, backgroundColor: '#222', marginHorizontal: 25, marginBottom: 25 }} />

      {/* SECTION VÉHICULE ACTUEL */}
      <View style={{ paddingHorizontal: 25 }}>
        <Text style={{ color: '#CCFF00', fontSize: 12, fontWeight: 'bold', letterSpacing: 1, marginBottom: 15 }}>VÉHICULE ACTUEL</Text>
        
        {/* Affichage de la photo actuelle récupérée du serveur */}
        <View style={{ backgroundColor: '#111', borderRadius: 20, overflow: 'hidden', marginBottom: 20, borderWidth: 1, borderColor: '#222' }}>
          {vehicleInfo.photo ? (
            <Image 
              source={{ uri: `${API_BASE_URL}${vehicleInfo.photo}` }} 
              style={{ width: '100%', height: 180, resizeMode: 'cover' }} 
            />
          ) : (
            <View style={{ width: '100%', height: 120, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0A0A' }}>
              <Ionicons name="car-outline" size={50} color="#222" />
              <Text style={{ color: '#444', fontSize: 12, marginTop: 5 }}>Aucune photo enregistrée</Text>
            </View>
          )}
          
          <View style={{ padding: 15 }}>
            <Text style={{ color: '#888', fontSize: 13 }}>Modèle : <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{vehicleInfo.model || '---'}</Text></Text>
            <Text style={{ color: '#888', fontSize: 13, marginTop: 8 }}>Plaque : <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{vehicleInfo.plate || '---'}</Text></Text>
          </View>
        </View>

        {/* FORMULAIRE DE MODIFICATION */}
        <Text style={{ color: '#CCFF00', fontSize: 12, fontWeight: 'bold', marginTop: 10, marginBottom: 15 }}>MODIFIER LES INFORMATIONS</Text>

        <TouchableOpacity style={styles.photoPicker} onPress={pickImage}>
          {newPhoto ? (
            <Image source={{ uri: newPhoto }} style={styles.previewImg} />
          ) : (
            <View style={{ alignItems: 'center' }}>
              <Ionicons name="camera" size={40} color="#333" />
              <Text style={{ color: '#666', marginTop: 10, fontSize: 12 }}>Changer la photo du véhicule</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.inputGroup}>
          <Text style={{ color: '#666', marginBottom: 8, fontSize: 12 }}>Modèle du véhicule</Text>
          <TextInput 
            style={[styles.input, { color: '#FFF' }]} 
            value={newModel}
            onChangeText={setNewModel}
            placeholderTextColor="#444"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={{ color: '#666', marginBottom: 8, fontSize: 12 }}>Numéro de Plaque</Text>
          <TextInput 
            style={[styles.input, { color: '#FFF' }]} 
            value={newPlate}
            onChangeText={setNewPlate}
            placeholderTextColor="#444"
          />
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleUpdate} disabled={uploading}>
          {uploading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={{ color: '#000', fontWeight: 'bold' }}>ENREGISTRER LES CHANGEMENTS</Text>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 40, paddingBottom: 20 }}
        onPress={async () => {
          await AsyncStorage.clear();
          navigation.reset({ index: 0, routes: [{ name: 'UserType' }] });
        }}
      >
        <Ionicons name="power" size={20} color="#FF4444" />
        <Text style={{ color: '#FF4444', marginLeft: 10, fontWeight: 'bold' }}>Se déconnecter</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}