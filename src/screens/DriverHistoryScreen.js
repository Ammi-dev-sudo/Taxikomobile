import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // 🔥 AJOUTER
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DriverHistoryScreen({ navigation }) {
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const API_URL = "http://192.168.1.69:3000";

    useEffect(() => { fetchDriverRides(); }, []);

    const fetchDriverRides = async () => {
        const email = await AsyncStorage.getItem('userEmail');
        const res = await fetch(`${API_URL}/api/driver-history?email=${email}`);
        const data = await res.json();
        if (data.success) setRides(data.rides);
        setLoading(false);
    };

    const updateStatus = async (rideId, nextStatus) => {
        await fetch(`${API_URL}/api/update-ride-status`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rideId, newStatus: nextStatus })
        });
        fetchDriverRides();
    };

    const renderItem = ({ item }) => {
        const isTermine = item.statut === 'termine';
        const isEnAttente = item.statut === 'en_attente';

        return (
            <View style={[styles.card, isTermine && { opacity: 0.5 }]}>
                <Text style={styles.routeText}>{item.lieu_depart} ➔ {item.destination}</Text>
                
                <View style={styles.buttonRow}>
                    {isEnAttente && (
                        <TouchableOpacity style={styles.acceptBtn} onPress={() => updateStatus(item.id, 'accepte')}>
                            <Text style={styles.btnText}>ACCEPTER LA COURSE</Text>
                        </TouchableOpacity>
                    )}
                    
                    <TouchableOpacity 
                        style={[styles.chatBtn, isTermine && { borderColor: '#555' }]}
                        onPress={() => navigation.navigate('DriverChat', { rideId: item.id })}
                        disabled={false}
                    >
                        <Text style={[styles.chatBtnText, isTermine && { color: '#555' }]}>
                            {isTermine ? "VOIR L'HISTORIQUE" : "VOIR MESSAGES & COMPTEUR"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* 🔥 HEADER AVEC BOUTON RETOUR */}
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.backButton} 
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="chevron-back" size={28} color="#CCFF00" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Mes Courses</Text>
                <View style={styles.headerRight} />
            </View>

            {loading ? <ActivityIndicator color="#CCFF00" /> : 
                <FlatList data={rides} renderItem={renderItem} keyExtractor={item => item.id.toString()} />
            }
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000', padding: 15 },
    
    // 🔥 NOUVEAU : Header avec bouton retour
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        paddingTop: 10,
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        color: '#CCFF00',
        fontSize: 22,
        fontWeight: 'bold',
        flex: 1,
        textAlign: 'center',
    },
    headerRight: {
        width: 40,
    },
    
    card: { backgroundColor: '#111', padding: 15, borderRadius: 12, marginBottom: 15, borderLeftWidth: 4, borderColor: '#CCFF00' },
    routeText: { color: '#FFF', fontSize: 16, marginBottom: 15 },
    buttonRow: { flexDirection: 'column' },
    acceptBtn: { backgroundColor: '#CCFF00', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
    chatBtn: { padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#CCFF00', alignItems: 'center' },
    chatBtnText: { color: '#CCFF00', fontWeight: 'bold' },
    btnText: { color: '#000', fontWeight: 'bold' }
});