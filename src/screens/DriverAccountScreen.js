import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Image, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DriverAccountScreen({ route, navigation }) {
    const { rideId } = route.params || {}; 
    
    // États du Profil
    const [driverName, setDriverName] = useState("");
    const [myEmail, setMyEmail] = useState('');
    const [carMarque, setCarMarque] = useState("");
    const [carPlaque, setCarPlaque] = useState("");
    const [photo, setPhoto] = useState(null);
    const [saving, setSaving] = useState(false);

    // États du Chat & Compteur
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [rideStatus, setRideStatus] = useState('');
    const [elapsedTime, setElapsedTime] = useState("00:00");
    const [currentPrice, setCurrentPrice] = useState(0);
    const API_URL = "http://192.168.1.69:3000";

    useEffect(() => {
        const init = async () => {
            const email = await AsyncStorage.getItem('userEmail');
            const name = await AsyncStorage.getItem('userName');
            setMyEmail(email || '');
            setDriverName(name || "Chauffeur");
            if (email) {
                loadVehicleInfo(email);
            }
        };
        init();

        // SÉCURITÉ : On ne lance les requêtes de course que si rideId est valide
        if (rideId && rideId !== "undefined") {
            fetchMessages();
            checkRideStatus();
            const interval = setInterval(() => {
                fetchMessages();
                checkRideStatus();
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [rideId]);

    const loadVehicleInfo = async (email) => {
        try {
            const res = await fetch(`${API_URL}/api/vehicle/${email}`);
            const data = await res.json();
            if (data.success && data.vehicle) {
                setCarMarque(data.vehicle.model || "");
                setCarPlaque(data.vehicle.license_plate || "");
                if (data.vehicle.vehicle_photo) {
                    setPhoto(`${API_URL}${data.vehicle.vehicle_photo}`);
                }
            }
        } catch (e) {
            console.log("Erreur lors du chargement du véhicule :", e);
        }
    };

    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permissionResult.granted) {
            Alert.alert("Fidirana nolavina", "Mila alalana hidirana amin'ny sary ny fampiharana.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7,
        });

        if (!result.canceled && result.assets.length > 0) {
            setPhoto(result.assets[0].uri);
        }
    };

    const updateCarInfo = async () => {
        if (!carMarque.trim() || !carPlaque.trim()) {
            Alert.alert("Fampitandremana", "Fenoy tsara ny marque sy ny plaque.");
            return;
        }

        setSaving(true);
        try {
            const formData = new FormData();
            formData.append('email', myEmail);
            formData.append('model', carMarque);
            formData.append('plate', carPlaque);

            if (photo && !photo.startsWith('http')) {
                const filename = photo.split('/').pop();
                const match = /\.(\w+)$/.exec(filename);
                const type = match ? `image/${match[1]}` : `image`;
                formData.append('photo', { uri: photo, name: filename, type });
            }

            const res = await fetch(`${API_URL}/api/vehicle`, {
                method: 'POST',
                body: formData,
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            const data = await res.json();
            if (data.success) {
                Alert.alert("Succès", "Voatahiry tam-pahombiazana ny mombamomba ny fiara!");
                if (data.photoUrl) setPhoto(`${API_URL}${data.photoUrl}`);
            } else {
                Alert.alert("Erreur", data.message);
            }
        } catch (e) {
            Alert.alert("Erreur", "Tsy tafa ny fifandraisana amin'ny mpizara.");
            console.log(e);
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        Alert.alert("Déconnexion", "Hivoaka ny kaontinao ve ianao?", [
            { text: "Tsia" },
            { text: "Eny", onPress: async () => {
                await AsyncStorage.clear();
                navigation.replace("UserType");
            }}
        ]);
    };

    const checkRideStatus = async () => {
        if (!rideId || rideId === "undefined") return;
        try {
            const res = await fetch(`${API_URL}/api/ride-status/${rideId}`);
            const data = await res.json();
            if (data.success && data.ride) {
                setRideStatus(data.ride.statut);
                if (data.ride.heure_debut && data.ride.statut !== 'termine') {
                    const start = new Date(data.ride.heure_debut).getTime();
                    const diff = Math.floor((new Date().getTime() - start) / 1000);
                    const mins = Math.floor(diff / 60);
                    const secs = diff % 60;
                    setElapsedTime(`${mins < 10 ? '0' + mins : mins}:${secs < 10 ? '0' + secs : secs}`);
                    setCurrentPrice(Math.ceil((diff / 60) * 200)); 
                }
            }
        } catch (e) { console.log(e); }
    };

    const fetchMessages = async () => {
        if (!rideId || rideId === "undefined") return;
        try {
            const res = await fetch(`${API_URL}/api/messages/${rideId}`);
            const data = await res.json();
            if (data.success) setMessages(data.messages);
        } catch (e) { console.log(e); }
    };

    const sendMsg = async () => {
        if (!text.trim() || !rideId || rideId === "undefined") return;
        await fetch(`${API_URL}/api/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ride_id: rideId, sender_email: myEmail, text: text })
        });
        setText('');
        fetchMessages();
    };

    return (
        <SafeAreaView style={styles.container}>
            {rideId ? (
                /* --- MODE COURSE ACTIVE (CHAT & COMPTEUR) --- */
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                    <View style={styles.counterHeader}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backIcon}>
                            <Ionicons name="arrow-back" size={24} color="#CCFF00" />
                        </TouchableOpacity>
                        <Text style={styles.timerText}>{elapsedTime}</Text>
                        <Text style={styles.priceText}>{currentPrice} Ar</Text>
                    </View>
                    
                    <FlatList 
                        data={messages}
                        keyExtractor={(item, index) => index.toString()}
                        renderItem={({ item }) => (
                            <View style={[styles.bubble, item.sender_email === myEmail ? styles.driver : styles.client]}>
                                <Text style={{ color: item.sender_email === myEmail ? '#000' : '#FFF' }}>{item.text}</Text>
                            </View>
                        )}
                    />
                    
                    <View style={styles.inputArea}>
                        <TextInput style={styles.inputField} value={text} onChangeText={setText} placeholder="Hafatra..." placeholderTextColor="#666" />
                        <TouchableOpacity onPress={sendMsg} style={styles.sendIcon}>
                            <Ionicons name="send" size={24} color="#000" />
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            ) : (
                /* --- MODE PROFIL (MODIFICATIONS & DECONNEXION) --- */
                <ScrollView contentContainerStyle={styles.scrollContainer}>
                    <TouchableOpacity 
                                            style={styles.backButton} 
                                            onPress={() => navigation.goBack()}
                                        >
                                            <Ionicons name="chevron-back" size={28} color="#CCFF00" />
                                        </TouchableOpacity>
                    <View style={styles.profileHeader}>
                        
                        <TouchableOpacity style={styles.imageContainer} onPress={pickImage}>
                            <Image 
                                source={{ uri: photo || "https://via.placeholder.com/150" }} 
                                style={styles.profileImg} 
                            />
                            <View style={styles.editBadge}><Ionicons name="camera" size={20} color="#000" /></View>
                        </TouchableOpacity>
                        <Text style={styles.driverNameText}>{driverName}</Text>
                        <Text style={{ color: '#666', fontSize: 14 }}>{myEmail}</Text>
                    </View>

                    <View style={styles.formCard}>
                        <Text style={styles.label}>Marque ny fiara</Text>
                        <TextInput style={styles.input} value={carMarque} onChangeText={setCarMarque} placeholder="Marque..." placeholderTextColor="#444" />
                        
                        <Text style={styles.label}>Plaque d'immatriculation</Text>
                        <TextInput style={styles.input} value={carPlaque} onChangeText={setCarPlaque} placeholder="Plaque..." placeholderTextColor="#444" />

                        <TouchableOpacity style={styles.saveBtn} onPress={updateCarInfo} disabled={saving}>
                            {saving ? (
                                <ActivityIndicator color="#000" />
                            ) : (
                                <Text style={styles.saveBtnText}>HOTEHIRIZANA</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                        <Ionicons name="log-out-outline" size={24} color="#FF4444" />
                        <Text style={styles.logoutText}>Hivoaka (Déconnexion)</Text>
                    </TouchableOpacity>
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    scrollContainer: { padding: 20 },
    profileHeader: { alignItems: 'center', marginVertical: 20 },
    imageContainer: { width: 120, height: 120, position: 'relative' },
    profileImg: { width: 120, height: 120, borderRadius: 60, borderWidth: 2, borderColor: '#CCFF00', backgroundColor: '#222' },
    editBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#CCFF00', padding: 8, borderRadius: 20 },
    driverNameText: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginTop: 15 },
    formCard: { backgroundColor: '#111', padding: 20, borderRadius: 15, marginTop: 10 },
    label: { color: '#CCFF00', marginBottom: 5, fontSize: 13, fontWeight: 'bold' },
    input: { backgroundColor: '#1A1A1A', padding: 12, borderRadius: 8, marginBottom: 20, color: '#FFF', fontSize: 16 },
    saveBtn: { backgroundColor: '#CCFF00', padding: 15, borderRadius: 8, alignItems: 'center', height: 50, justifyContent: 'center' },
    saveBtnText: { fontWeight: 'bold', color: '#000', fontSize: 16 },
    logoutBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 40, padding: 15 },
    logoutText: { color: '#FF4444', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },
    counterHeader: { backgroundColor: '#111', padding: 20, alignItems: 'center', borderBottomWidth: 1, borderColor: '#CCFF00' },
    backIcon: { position: 'absolute', left: 20, top: 25 },
    timerText: { color: '#CCFF00', fontSize: 35, fontWeight: 'bold' },
    priceText: { color: '#FFF' },
    bubble: { padding: 12, margin: 8, borderRadius: 15, maxWidth: '80%' },
    client: { backgroundColor: '#333', alignSelf: 'flex-start' },
    driver: { backgroundColor: '#CCFF00', alignSelf: 'flex-end' },
    inputArea: { flexDirection: 'row', padding: 10, alignItems: 'center', backgroundColor: '#111' },
    inputField: { flex: 1, color: '#FFF', backgroundColor: '#222', borderRadius: 25, paddingHorizontal: 15, height: 45, marginRight: 10 },
    sendIcon: { backgroundColor: '#CCFF00', padding: 10, borderRadius: 25 }
});