import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLanguage } from '../hooks/useLanguage';

export default function DriverHistoryScreen({ navigation }) {
    const { t } = useLanguage();
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hasActiveRide, setHasActiveRide] = useState(false);
    const API_URL = "http://192.168.1.69:3000";

    useEffect(() => {
        fetchDriverRides();
        const interval = setInterval(fetchDriverRides, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchDriverRides = async () => {
        const email = await AsyncStorage.getItem('userEmail');
        const res = await fetch(`${API_URL}/api/driver-history?email=${email}`);
        const data = await res.json();
        if (data.success) {
            setRides(data.rides);
            const active = data.rides.some(ride => ride.statut === 'accepte' || ride.statut === 'en_cours');
            setHasActiveRide(active);
        }
        setLoading(false);
    };

    const updateStatus = async (rideId, nextStatus) => {
        if (nextStatus === 'accepte' && hasActiveRide) {
            Alert.alert("❌ Impossible", t('activeRideWarning'));
            return;
        }

        const res = await fetch(`${API_URL}/api/update-ride-status`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rideId, newStatus: nextStatus })
        });

        const data = await res.json();
        if (data.success) {
            Alert.alert("✅ Succès", data.message || "Statut mis à jour");
            fetchDriverRides();
        } else {
            Alert.alert("❌ Erreur", data.message || "Impossible de mettre à jour le statut");
        }
    };

    const getStatusLabel = (statut) => {
        switch (statut) {
            case 'en_attente': return t('statusWaiting');
            case 'accepte': return t('statusAccepted');
            case 'en_cours': return t('statusInProgress');
            case 'termine': return t('statusFinished');
            case 'annule': return t('statusCancelled');
            default: return statut;
        }
    };

    const getStatusColor = (statut) => {
        switch (statut) {
            case 'annule': return '#FF4444';
            default: return '#CCFF00';
        }
    };

    const renderItem = ({ item }) => {
        const isTermine = item.statut === 'termine';
        const isEnAttente = item.statut === 'en_attente';
        const isAccepteOuEnCours = item.statut === 'accepte' || item.statut === 'en_cours';
        const isAnnule = item.statut === 'annule';
        const acceptButtonDisabled = isEnAttente && hasActiveRide;

        return (
            <View style={[styles.card, (isTermine || isAnnule) && { opacity: 0.5 }]}>
                <Text style={styles.routeText}>{item.lieu_depart} ➔ {item.destination}</Text>
                <Text style={styles.statusText}>
                    Statut: <Text style={{
                        color: getStatusColor(item.statut),
                        fontWeight: 'bold'
                    }}>
                        {getStatusLabel(item.statut)}
                    </Text>
                </Text>

                {!isAnnule && (
                    <View style={styles.buttonRow}>
                        {isEnAttente && (
                            <TouchableOpacity
                                style={[
                                    styles.acceptBtn,
                                    acceptButtonDisabled && styles.acceptBtnDisabled
                                ]}
                                onPress={() => updateStatus(item.id, 'accepte')}
                                disabled={acceptButtonDisabled}
                            >
                                <Text style={[
                                    styles.btnText,
                                    acceptButtonDisabled && styles.btnTextDisabled
                                ]}>
                                    {acceptButtonDisabled ? t('activeRideWarningShort') : t('acceptRide')}
                                </Text>
                            </TouchableOpacity>
                        )}

                        {isAccepteOuEnCours && (
                            <TouchableOpacity
                                style={styles.startBtn}
                                onPress={() => navigation.navigate('DriverChat', { rideId: item.id })}
                            >
                                <Text style={styles.btnText}>
                                    {item.statut === 'accepte' ? t('startRide') : t('viewCounter')}
                                </Text>
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity
                            style={[styles.chatBtn, isTermine && { borderColor: '#555' }]}
                            onPress={() => navigation.navigate('DriverChat', { rideId: item.id })}
                            disabled={false}
                        >
                            <Text style={[styles.chatBtnText, isTermine && { color: '#555' }]}>
                                {isTermine ? t('viewHistory') : t('viewMessages')}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}

                {isAnnule && (
                    <View style={styles.cancelledBox}>
                        <Ionicons name="close-circle" size={20} color="#FF4444" />
                        <Text style={styles.cancelledText}>{t('rideCancelled')}</Text>
                    </View>
                )}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="chevron-back" size={28} color="#CCFF00" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('myRides')}</Text>
                <View style={styles.headerRight} />
            </View>

            {hasActiveRide && (
                <View style={styles.warningBox}>
                    <Ionicons name="alert-circle" size={20} color="#FF4444" />
                    <Text style={styles.warningText}>
                        {t('activeRideWarning')}
                    </Text>
                </View>
            )}

            {loading ? <ActivityIndicator color="#CCFF00" /> :
                <FlatList data={rides} renderItem={renderItem} keyExtractor={item => item.id.toString()} />
            }
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000', padding: 15 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, paddingTop: 10 },
    backButton: { padding: 5 },
    headerTitle: { color: '#CCFF00', fontSize: 22, fontWeight: 'bold', flex: 1, textAlign: 'center' },
    headerRight: { width: 40 },
    warningBox: { backgroundColor: '#FF444422', borderLeftWidth: 4, borderColor: '#FF4444', padding: 12, borderRadius: 8, marginBottom: 15, flexDirection: 'row', alignItems: 'center' },
    warningText: { color: '#FF4444', fontWeight: 'bold', marginLeft: 10, flex: 1 },
    card: { backgroundColor: '#111', padding: 15, borderRadius: 12, marginBottom: 15, borderLeftWidth: 4, borderColor: '#CCFF00' },
    routeText: { color: '#FFF', fontSize: 16, marginBottom: 10, fontWeight: 'bold' },
    statusText: { color: '#AAA', fontSize: 13, marginBottom: 12 },
    buttonRow: { flexDirection: 'column', gap: 10 },
    cancelledBox: { backgroundColor: '#FF444422', borderLeftWidth: 3, borderColor: '#FF4444', padding: 12, borderRadius: 8, flexDirection: 'row', alignItems: 'center', marginTop: 10 },
    cancelledText: { color: '#FF4444', fontWeight: 'bold', marginLeft: 10, fontSize: 13 },
    acceptBtn: { backgroundColor: '#CCFF00', padding: 12, borderRadius: 8, alignItems: 'center' },
    acceptBtnDisabled: { backgroundColor: '#555', opacity: 0.6 },
    startBtn: { backgroundColor: '#00AA00', padding: 12, borderRadius: 8, alignItems: 'center' },
    chatBtn: { padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#CCFF00', alignItems: 'center' },
    btnText: { color: '#000', fontWeight: 'bold', fontSize: 14 },
    btnTextDisabled: { color: '#888' },
    chatBtnText: { color: '#CCFF00', fontWeight: 'bold' },
});