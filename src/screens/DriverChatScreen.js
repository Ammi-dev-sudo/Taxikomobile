import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DriverChatScreen({ route, navigation }) {
    const params = route.params || {};
    const rideId = params.rideId || params.id;

    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [myEmail, setMyEmail] = useState('');
    const [rideStatus, setRideStatus] = useState('');
    const [elapsedTime, setElapsedTime] = useState("00:00");
    const [currentPrice, setCurrentPrice] = useState(0);
    const [rideInfo, setRideInfo] = useState({ 
        depart: '', 
        destination: '',
        choix_itineraire: null 
    });

    const API_URL = "http://192.168.1.69:3000";

    useEffect(() => {
        const init = async () => {
            const email = await AsyncStorage.getItem('userEmail');
            setMyEmail(email || 'chauffeur@taxi-ko.mg');
        };
        init();

        if (rideId && rideId !== "undefined") {
            fetchMessages();
            checkStatus();
            fetchRideInfo();
            const interval = setInterval(() => {
                fetchMessages();
                checkStatus();
            }, 3000);
            return () => clearInterval(interval);
        } else {
            Alert.alert("Erreur", "Aucun ID de course fourni !");
        }
    }, [rideId]);

    const fetchRideInfo = async () => {
        const numericId = parseInt(rideId, 10);
        if (!numericId || isNaN(numericId)) return;
        try {
            const res = await fetch(`${API_URL}/api/ride-status/${numericId}`);
            const data = await res.json();
            if (data.success && data.ride) {
                setRideInfo({
                    depart: data.ride.lieu_depart || '',
                    destination: data.ride.destination || '',
                    choix_itineraire: data.ride.choix_itineraire
                });
            }
        } catch (e) { console.log("Erreur rideInfo:", e); }
    };

    const checkStatus = async () => {
        const numericId = parseInt(rideId, 10);
        if (!numericId || isNaN(numericId)) return;
        try {
            const res = await fetch(`${API_URL}/api/ride-status/${numericId}`);
            const data = await res.json();
            if (data.success && data.ride) {
                setRideStatus(data.ride.statut);
                if (data.ride.heure_debut && data.ride.statut === 'en_cours') {
                    const start = new Date(data.ride.heure_debut).getTime();
                    const diff = Math.floor((new Date().getTime() - start) / 1000);
                    const mins = Math.floor(diff / 60);
                    const secs = diff % 60;
                    setElapsedTime(`${mins < 10 ? '0' + mins : mins}:${secs < 10 ? '0' + secs : secs}`);
                    setCurrentPrice(Math.ceil((diff / 60) * 200)); 
                }
            }
        } catch (e) { console.log("Erreur statut:", e); }
    };

    const fetchMessages = async () => {
        const numericId = parseInt(rideId, 10);
        if (!numericId || isNaN(numericId)) return;
        try {
            const res = await fetch(`${API_URL}/api/messages/${numericId}`);
            const data = await res.json();
            if (data.success) setMessages(data.messages);
        } catch (e) { console.log("Erreur messages:", e); }
    };

    const openMap = () => {
        if (!rideInfo.depart || !rideInfo.destination) {
            Alert.alert("Info", "Itinéraire non disponible");
            return;
        }
        navigation.navigate('Map', {
            rideId: rideId,
            depart: rideInfo.depart,
            destination: rideInfo.destination,
            status: rideStatus,
            choix_itineraire: rideInfo.choix_itineraire
        });
    };

    const handleAction = async (action) => {
        const numericRideId = parseInt(rideId, 10);
        if (!numericRideId || isNaN(numericRideId)) {
            Alert.alert("Erreur", `ID invalide: ${rideId}`);
            return;
        }
        const endpoint = action === 'en_cours' ? '/api/start-ride' : '/api/update-ride-status';
        const body = JSON.stringify({ rideId: numericRideId, newStatus: action });
        try {
            const res = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: body
            });
            const data = await res.json();
            if (data.success) {
                setRideStatus(action); 
                if (action === 'termine') {
                    Alert.alert("Course terminée", "Succès !");
                    navigation.navigate("DriverDashboard");
                }
            } else {
                Alert.alert("Erreur", data.error || "Échec");
            }
        } catch (e) {
            Alert.alert("Erreur réseau", e.message);
        }
    };

    const sendMsg = async () => {
        const numericId = parseInt(rideId, 10);
        if (!text.trim() || !numericId || isNaN(numericId)) return;
        try {
            await fetch(`${API_URL}/api/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ride_id: numericId, sender_email: myEmail, text: text })
            });
            setText('');
            fetchMessages();
        } catch (e) { console.log(e); }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                
                {/* 🔥 HEADER AVEC BOUTON RETOUR */}
                <View style={styles.header}>
                    <TouchableOpacity 
                        style={styles.backButton} 
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="chevron-back" size={28} color="#CCFF00" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Course </Text>
                    <View style={styles.headerRight} />
                </View>

                <View style={styles.headerControl}>
                    <Text style={styles.timerText}>{elapsedTime}</Text>
                    <Text style={styles.priceText}>{currentPrice} Ar</Text>

                    <TouchableOpacity style={styles.mapBtn} onPress={openMap}>
                        <Ionicons name="map" size={20} color="#000" />
                        <Text style={styles.mapBtnText}>Voir Itinéraire</Text>
                    </TouchableOpacity>

                    {(rideInfo.depart && rideInfo.destination) && (
                        <View style={styles.routeInfo}>
                            <Text style={styles.routeText} numberOfLines={1}>
                                📍 {rideInfo.depart} → 🏁 {rideInfo.destination}
                            </Text>
                            {rideInfo.choix_itineraire && (
                                <Text style={styles.choiceText}>
                                    Choix: {rideInfo.choix_itineraire === 1 ? 'Efficace' : 'Moyen'}
                                </Text>
                            )}
                        </View>
                    )}

                    <View style={styles.btnRow}>
                        {(!rideStatus || rideStatus === 'accepte') && (
                            <TouchableOpacity style={styles.startBtn} onPress={() => handleAction('en_cours')}>
                                <Text style={styles.btnText}>DÉMARRER LA COURSE</Text>
                            </TouchableOpacity>
                        )}
                        {rideStatus === 'en_cours' && (
                            <TouchableOpacity style={styles.stopBtn} onPress={() => handleAction('termine')}>
                                <Text style={styles.btnText}>TERMINER (STOP)</Text>
                            </TouchableOpacity>
                        )}
                        {rideStatus === 'termine' && (
                            <View style={styles.statusBadge}>
                                <Text style={styles.btnText}>COURSE TERMINÉE</Text>
                            </View>
                        )}
                    </View>
                </View>

                <FlatList 
                    data={messages}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={({ item }) => (
                        <View style={[styles.bubble, item.sender_email === myEmail ? styles.driver : styles.client]}>
                            <Text style={{ color: item.sender_email === myEmail ? '#000' : '#FFF' }}>
                                {item.text}
                            </Text>
                        </View>
                    )}
                />

                <View style={styles.inputArea}>
                    <TextInput 
                        style={styles.input} 
                        value={text} 
                        onChangeText={setText} 
                        placeholder="Hafatra..." 
                        placeholderTextColor="#666" 
                    />
                    <TouchableOpacity onPress={sendMsg} style={styles.sendIcon}>
                        <Ionicons name="send" size={24} color="#000" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    
    // 🔥 HEADER AVEC BOUTON RETOUR
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        paddingVertical: 10,
        backgroundColor: '#111',
        borderBottomWidth: 1,
        borderBottomColor: '#333',
        paddingTop: Platform.OS === 'ios' ? 50 : 15,
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1,
        textAlign: 'center',
    },
    headerRight: {
        width: 40,
    },
    
    headerControl: { 
        padding: 15, 
        alignItems: 'center', 
        backgroundColor: '#111', 
        borderBottomWidth: 1, 
        borderColor: '#CCFF00' 
    },
    timerText: { color: '#CCFF00', fontSize: 32, fontWeight: 'bold' },
    priceText: { color: '#FFF', fontSize: 16 },
    
    mapBtn: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        backgroundColor: '#CCFF00', 
        paddingHorizontal: 20, 
        paddingVertical: 10, 
        borderRadius: 8, 
        marginTop: 10,
        marginBottom: 5
    },
    mapBtnText: { color: '#000', fontWeight: 'bold', marginLeft: 8, fontSize: 14 },
    routeInfo: { marginTop: 5, alignItems: 'center', paddingHorizontal: 10 },
    routeText: { color: '#FFF', fontSize: 12, textAlign: 'center' },
    choiceText: { color: '#CCFF00', fontSize: 11, marginTop: 2, fontStyle: 'italic' },
    
    btnRow: { marginTop: 10, width: '100%' },
    startBtn: { backgroundColor: '#CCFF00', padding: 12, borderRadius: 8, alignItems: 'center' },
    stopBtn: { backgroundColor: '#FF4444', padding: 12, borderRadius: 8, alignItems: 'center' },
    statusBadge: { backgroundColor: '#333', padding: 10, borderRadius: 8, alignItems: 'center' },
    btnText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
    bubble: { padding: 12, margin: 8, borderRadius: 15, maxWidth: '80%' },
    client: { backgroundColor: '#333', alignSelf: 'flex-start' },
    driver: { backgroundColor: '#CCFF00', alignSelf: 'flex-end' },
    inputArea: { flexDirection: 'row', padding: 10, backgroundColor: '#1A1A1A', alignItems: 'center', borderTopWidth: 1, borderColor: '#333' },
    input: { flex: 1, color: '#FFF', fontSize: 16, paddingHorizontal: 15, backgroundColor: '#222', borderRadius: 25, height: 45, marginRight: 10 },
    sendIcon: { backgroundColor: '#CCFF00', padding: 10, borderRadius: 25, width: 45, height: 45, justifyContent: 'center', alignItems: 'center' }
});