import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import styles from '../styles/screens/ChatStyles';

export default function ChatScreen({ route, navigation }) {
  // Récupération sécurisée des paramètres
  const { rideId, depart, destination } = route.params || {};
  
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [myEmail, setMyEmail] = useState('');
  const [tripOptions, setTripOptions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPrices, setShowPrices] = useState(false);

  const API_URL = "http://192.168.1.69:3000";

  // --- FONCTIONS ---

  const fetchMessages = useCallback(async () => {
    if (!rideId) return;
    try {
      const response = await fetch(`${API_URL}/api/messages/${rideId}`);
      const data = await response.json();
      if (data.success) setMessages(data.messages);
    } catch (e) {
      console.log("Erreur messages:", e);
    }
  }, [rideId]);

  const fetchTripOptions = async () => {
    // Verification CRITIQUE pour éviter le "undefined" dans tes logs
    if (!depart || !destination) {
      console.log("Données de trajet manquantes");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const url = `${API_URL}/api/calculate-trips?startName=${encodeURIComponent(depart)}&endName=${encodeURIComponent(destination)}&rideId=${rideId}`;
      const resp = await fetch(url);
      const data = await resp.json();
      
      if (data.success) {
        setTripOptions(data);
      } else {
        setTripOptions(null);
      }
    } catch (e) {
      console.log("Erreur fetchTripOptions:", e);
      setTripOptions(null);
    } finally {
      setLoading(false);
    }
  };

 // Dans ChatScreen.js

const selectItinerary = async (type, price) => {
  // Conversion du type en entier pour la base de données
  const choiceInt = (type === 'efficace') ? 1 : 2; 

  try {
    const resp = await fetch(`${API_URL}/api/select-route`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        rideId: rideId, 
        choiceInt: choiceInt // Envoi de l'INT (1 ou 2)
      })
    });
    
    const data = await resp.json();
    if (data.success) {
      // On envoie toujours le message texte pour informer le chauffeur dans le chat
      sendMessage(`J'ai choisi l'itinéraire ${type === 'efficace' ? 'Rapide' : 'Alternatif'} (${price} Ar).`);
      
      // Optionnel : masquer les boutons après le choix
      setShowPrices(false); 
    }
  } catch (e) {
    console.error("Erreur lors de la sélection:", e);
  }
};

  const sendMessage = async (textOverride = null) => {
    const text = textOverride || inputText;
    if (!text.trim()) return;
    try {
      await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ride_id: rideId, sender_email: myEmail, text })
      });
      if (!textOverride) setInputText('');
      fetchMessages();
    } catch (e) { console.error(e); }
  };

  // --- CYCLE DE VIE ---

  useEffect(() => {
    const init = async () => {
      const email = await AsyncStorage.getItem('userEmail');
      setMyEmail(email);
      
      // On ne lance le calcul QUE SI on a les quartiers
      if (depart && destination) {
        await fetchTripOptions();
      } else {
        setLoading(false);
      }
      fetchMessages();
    };

    init();
    const interval = setInterval(fetchMessages, 4000);
    return () => clearInterval(interval);
  }, [depart, destination, fetchMessages]);

  // --- RENDU ---

const renderHeader = () => {
  if (loading) return <ActivityIndicator color="#CCFF00" />;

  return (
    <View style={localStyles.itineraryBox}>
      {/* Bouton pour voir le trajet sur la carte */}
      <TouchableOpacity 
        style={localStyles.mainButton}
        onPress={() => navigation.navigate("Map", { depart, destination, rideId })}
      >
        <Ionicons name="map" size={20} color="#000" />
        <Text style={localStyles.mainButtonText}>Voir le trajet sur la carte</Text>
      </TouchableOpacity>

      {/* Options de prix affichées directement en dessous */}
      <View style={[localStyles.optionsRow, { marginTop: 15 }]}>
        <TouchableOpacity 
          style={[localStyles.optionCard, { borderColor: '#CCFF00' }]} 
          onPress={() => selectItinerary('efficace', tripOptions.prices.efficace)}
        >
          <Text style={localStyles.optionPrice}>{tripOptions.prices.efficace} Ar</Text>
          <Text style={localStyles.optionLabel}>Rapide</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[localStyles.optionCard, { borderColor: '#FFA500' }]} 
          onPress={() => selectItinerary('moyen', tripOptions.prices.moyen)}
        >
          <Text style={localStyles.optionPrice}>{tripOptions.prices.moyen} Ar</Text>
          <Text style={localStyles.optionLabel}>Alternatif</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="chevron-back" size={28} color="#CCFF00" /></TouchableOpacity>
        <Text style={styles.headerTitle}>{depart?.split(' ')[0] || "..."} → {destination?.split(' ')[0] || "..."}</Text>
      </View>
      <FlatList
        data={messages}
        ListHeaderComponent={renderHeader}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={[styles.msgBubble, item.sender_email === myEmail ? styles.myMsg : styles.otherMsg]}>
            <Text style={item.sender_email === myEmail ? styles.myMsgText : styles.otherMsgText}>{item.text}</Text>
          </View>
        )}
      />
      <View style={styles.inputContainer}>
        <TextInput style={styles.input} value={inputText} onChangeText={setInputText} placeholder="Message..." placeholderTextColor="#666" />
        <TouchableOpacity style={styles.sendBtn} onPress={() => sendMessage()}><Ionicons name="send" size={24} color="#000" /></TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const localStyles = StyleSheet.create({
  itineraryBox: { backgroundColor: '#111', padding: 15, margin: 10, borderRadius: 15 },
  mainButton: { backgroundColor: '#CCFF00', flexDirection: 'row', padding: 15, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  mainButtonText: { color: '#000', fontWeight: 'bold', fontSize: 16, marginLeft: 10 },
  optionsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  optionCard: { width: '48%', backgroundColor: '#1A1A1A', padding: 12, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  optionLabel: { color: '#888', fontSize: 11 },
  optionPrice: { color: '#FFF', fontSize: 15, fontWeight: 'bold' }
});