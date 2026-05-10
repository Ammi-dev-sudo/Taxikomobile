import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DriverHistoryScreen({ navigation }) {
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchDriverRides(); }, []);

    const fetchDriverRides = async () => {
        const email = await AsyncStorage.getItem('userEmail');
        const res = await fetch(`http://192.168.1.69:3000/api/driver-history?email=${email}`);
        const data = await res.json();
        if (data.success) setRides(data.rides);
        setLoading(false);
    };

    const updateStatus = async (rideId, nextStatus) => {
        await fetch('http://192.168.1.69:3000/api/update-ride-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rideId, newStatus: nextStatus })
        });
        fetchDriverRides(); // Rafraîchir la liste
    };

    const renderItem = ({ item }) => {
        const isEnAttente = item.statut === 'en_attente';
        const isAccepte = item.statut === 'accepte';
        const isTermine = item.statut === 'termine';

        return (
            <View style={styles.card}>
                <Text style={styles.routeText}>{item.lieu_depart} ➔ {item.destination}</Text>
                
                <View style={styles.buttonRow}>
                    {/* Bouton EN COURS / ATTENTE */}
                    <TouchableOpacity 
                        style={[styles.btn, isEnAttente ? styles.activeBtn : styles.disabledBtn]}
                        disabled={!isEnAttente}
                    >
                        <Text style={styles.btnText}>En cours</Text>
                    </TouchableOpacity>

                    {/* Bouton ACCEPTER */}
                    <TouchableOpacity 
                        style={[styles.btn, isAccepte ? styles.activeBtn : styles.disabledBtn]}
                        onPress={() => updateStatus(item.id, 'accepte')}
                        disabled={!isEnAttente || isTermine}
                    >
                        <Text style={styles.btnText}>Accepter</Text>
                    </TouchableOpacity>

                    {/* Bouton TERMINER */}
                    <TouchableOpacity 
                        style={[styles.btn, isTermine ? styles.activeBtn : styles.disabledBtn]}
                        onPress={() => updateStatus(item.id, 'termine')}
                        disabled={isTermine || isEnAttente}
                    >
                        <Text style={styles.btnText}>Terminer</Text>
                    </TouchableOpacity>
                </View>

                {/* Bouton pour voir les messages de ce client spécifique */}
                <TouchableOpacity 
                    style={styles.chatBtn}
                    onPress={() => navigation.navigate('DriverChat', { rideId: item.id })}
                >
                    <Text style={styles.chatBtnText}>✉ Voir Messages</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Mes Courses Chauffeur</Text>
            {loading ? <ActivityIndicator color="#CCFF00" /> : 
                <FlatList data={rides} renderItem={renderItem} keyExtractor={item => item.id.toString()} />
            }
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000', padding: 15 },
    title: { color: '#CCFF00', fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
    card: { backgroundColor: '#111', padding: 15, borderRadius: 12, marginBottom: 15 },
    routeText: { color: '#FFF', fontSize: 16, marginBottom: 15 },
    buttonRow: { flexDirection: 'row', justifyContent: 'space-between' },
    btn: { padding: 10, borderRadius: 5, width: '30%', alignItems: 'center' },
    activeBtn: { backgroundColor: '#CCFF00', opacity: 1 },
    disabledBtn: { backgroundColor: '#333', opacity: 0.4 },
    btnText: { color: '#000', fontSize: 12, fontWeight: 'bold' },
    chatBtn: { marginTop: 15, borderTopWidth: 1, borderColor: '#222', paddingTop: 10, alignItems: 'center' },
    chatBtnText: { color: '#CCFF00', fontWeight: 'bold' }
});