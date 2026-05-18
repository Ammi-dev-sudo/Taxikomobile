import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ChatScreen({ route, navigation }) {
  const { rideId, depart, destination } = route.params || {};
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [myEmail, setMyEmail] = useState('');
  
  const [rideStatus, setRideStatus] = useState('');
  const [elapsedTime, setElapsedTime] = useState("00:00");
  const [currentPrice, setCurrentPrice] = useState(0);
  const [selectedRoute, setSelectedRoute] = useState(null); // 🔥 NOUVEAU

  const API_URL = "http://192.168.1.69:3000";
  const TARIF_MIN = 200;

  useEffect(() => {
    const init = async () => {
      const email = await AsyncStorage.getItem('userEmail');
      setMyEmail(email);
    };
    init();

    const interval = setInterval(() => {
      fetchMessages();
      checkRideLiveStatus();
    }, 3000);
    return () => clearInterval(interval);
  }, [rideId]);

  const checkRideLiveStatus = async () => {
    try {
      const res = await fetch(`${API_URL}/api/ride-status/${rideId}`);
      const data = await res.json();
      if (data.success && data.ride) {
        setRideStatus(data.ride.statut);
        if (data.ride.heure_debut) {
            const start = new Date(data.ride.heure_debut).getTime();
            const now = new Date().getTime();
            const diff = Math.floor((now - start) / 1000);
            if (diff > 0 && data.ride.statut !== 'termine') {
                const mins = Math.floor(diff / 60);
                const secs = diff % 60;
                setElapsedTime(`${mins < 10 ? '0'+mins : mins}:${secs < 10 ? '0'+secs : secs}`);
                setCurrentPrice(Math.ceil((diff / 60) * TARIF_MIN));
            }
        }
      }
    } catch (e) { console.log(e); }
  };

  const fetchMessages = async () => {
    if (!rideId) return;
    const response = await fetch(`${API_URL}/api/messages/${rideId}`);
    const data = await response.json();
    if (data.success) setMessages(data.messages);
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;
    await fetch(`${API_URL}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ride_id: rideId, sender_email: myEmail, text: inputText })
    });
    setInputText('');
    fetchMessages();
  };

  // 🔥 NOUVEAU : Naviguer vers MapScreen
  const openMap = () => {
    navigation.navigate('Map', {
      rideId: rideId,
      depart: depart,
      destination: destination,
      status: rideStatus  // Passer le statut actuel
    });
  };

  // 🔥 NOUVEAU : Choisir un itinéraire directement
  const selectRoute = async (choice) => {
    try {
        // 🔥 PAS BESOIN DE PRIX - juste le choix
        console.log("🔍 selectRoute:", { choice, rideId });
        
        const res = await fetch(`${API_URL}/api/select-route`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                rideId: rideId, 
                choiceInt: choice
                // PAS DE 'price' ici
            })
        });
        
        const data = await res.json();
        console.log("📥 Réponse:", data);
        
        if (data.success) {
            setSelectedRoute(choice);
            
            // Message automatique au chauffeur
            const routeName = choice === 1 ? "Efficace" : "Moyen";
            const autoMessage = `🗺️ J'ai choisi l'itinéraire ${routeName}`;
            
            await fetch(`${API_URL}/api/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ride_id: rideId,
                    sender_email: myEmail,
                    text: autoMessage
                })
            });
            
            Alert.alert("✅ Itinéraire choisi", routeName);
        } else {
            Alert.alert("Erreur", data.error || data.message || "Échec");
        }
    } catch (e) {
        console.log("❌ Erreur:", e);
        Alert.alert("Erreur", "Impossible de choisir: " + e.message);
    }
};

  const renderHeader = () => (
    <View style={styles.counterBox}>
      <Text style={styles.timerText}>{elapsedTime}</Text>
      <Text style={styles.priceText}>{currentPrice} Ar</Text>
      <Text style={{color: '#888', fontSize: 12}}>
        {rideStatus === 'en_cours' ? 'Course en cours' : 
         rideStatus === 'accepte' ? 'Course acceptée' : 
         rideStatus === 'termine' ? 'Course terminée' : 'En attente'}
      </Text>
      
      {/* 🔥 BOUTON VOIR ITINÉRAIRE — TOUJOURS VISIBLE */}
      <TouchableOpacity style={styles.mapBtn} onPress={openMap}>
        <Ionicons name="map" size={20} color="#000" />
        <Text style={styles.mapBtnText}>Voir Itinéraire</Text>
      </TouchableOpacity>
      
      {/* 🔥 BOUTONS CHOIX — VISIBLE SEULEMENT SI 'accepte' */}
      {rideStatus === 'accepte' && (
        <View style={styles.choiceRow}>
          <TouchableOpacity 
            style={[styles.choiceBtn, selectedRoute === 1 && styles.choiceBtnActive]} 
            onPress={() => selectRoute(1)}
          >
            <Text style={styles.choiceText}>Option Efficace</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.choiceBtn, selectedRoute === 2 && styles.choiceBtnActive]} 
            onPress={() => selectRoute(2)}
          >
            <Text style={styles.choiceText}>Option Moyen</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {/* Message si déjà choisi */}
      {selectedRoute && rideStatus !== 'accepte' && (
        <Text style={styles.selectedText}>
          Itinéraire {selectedRoute === 1 ? 'Efficace' : 'Moyen'} choisi
        </Text>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#CCFF00" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trajet Taxi-Ko</Text>
      </View>
      
      <FlatList
        data={messages}
        ListHeaderComponent={renderHeader}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={[styles.msgBubble, item.sender_email === myEmail ? styles.myMsg : styles.otherMsg]}>
            <Text style={{ color: item.sender_email === myEmail ? '#000' : '#FFF' }}>{item.text}</Text>
          </View>
        )}
      />

      {rideStatus !== 'termine' && (
        <View style={styles.inputContainer}>
          <TextInput style={styles.input} value={inputText} onChangeText={setInputText} placeholder="Message..." placeholderTextColor="#666" />
          <TouchableOpacity onPress={sendMessage}>
            <Ionicons name="send" size={28} color="#CCFF00" />
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 15, paddingTop: 40, backgroundColor: '#111' },
  headerTitle: { color: '#FFF', fontSize: 18, marginLeft: 15, fontWeight: 'bold' },
  counterBox: { padding: 20, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#222' },
  timerText: { color: '#CCFF00', fontSize: 40, fontWeight: 'bold' },
  priceText: { color: '#FFF', fontSize: 18 },
  
  // 🔥 NOUVEAUX STYLES
  mapBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#CCFF00', 
    paddingHorizontal: 20, 
    paddingVertical: 10, 
    borderRadius: 8, 
    marginTop: 10 
  },
  mapBtnText: { color: '#000', fontWeight: 'bold', marginLeft: 8 },
  
  choiceRow: { 
    flexDirection: 'row', 
    marginTop: 10, 
    gap: 10 
  },
  choiceBtn: { 
    backgroundColor: '#333', 
    paddingHorizontal: 15, 
    paddingVertical: 8, 
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#555'
  },
  choiceBtnActive: { 
    backgroundColor: '#CCFF00', 
    borderColor: '#CCFF00' 
  },
  choiceText: { 
    color: '#FFF', 
    fontSize: 12,
    fontWeight: 'bold'
  },
  choiceBtnActive: { 
    backgroundColor: '#CCFF00', 
    borderColor: '#CCFF00' 
  },
  selectedText: { 
    color: '#CCFF00', 
    fontSize: 12, 
    marginTop: 5,
    fontStyle: 'italic'
  },
  
  msgBubble: { padding: 12, margin: 8, borderRadius: 15, maxWidth: '80%' },
  myMsg: { backgroundColor: '#CCFF00', alignSelf: 'flex-end' },
  otherMsg: { backgroundColor: '#333', alignSelf: 'flex-start' },
  inputContainer: { flexDirection: 'row', padding: 15, alignItems: 'center', backgroundColor: '#111' },
  input: { flex: 1, color: '#FFF', fontSize: 16 }
});