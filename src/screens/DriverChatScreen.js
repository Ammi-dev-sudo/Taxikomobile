import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

export default function DriverChatScreen({ route }) {
    const { rideId } = route.params;
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');

    useEffect(() => {
        const interval = setInterval(fetchMessages, 3000); // Rafraîchit toutes le 3s
        return () => clearInterval(interval);
    }, []);

    const fetchMessages = async () => {
        const res = await fetch(`http://192.168.1.69:3000/api/messages/${rideId}`);
        const data = await res.json();
        if (data.success) setMessages(data.messages);
    };

    const sendMsg = async () => {
        if (!text.trim()) return;
        await fetch('http://192.168.1.69:3000/api/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                ride_id: rideId, 
                sender_email: 'chauffeur@taxi-ko.mg', // À remplacer par l'email du chauffeur connecté
                text: text 
            })
        });
        setText('');
        fetchMessages();
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <FlatList 
                data={messages}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <View style={[
                        styles.bubble, 
                        item.sender_email.includes('chauffeur') ? styles.driver : styles.client
                    ]}>
                        <Text style={{ color: item.sender_email.includes('chauffeur') ? '#000' : '#FFF' }}>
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
                    placeholder="Répondre au client..." 
                    placeholderTextColor="#666" 
                />
                <TouchableOpacity onPress={sendMsg} style={styles.sendBtn}>
                    <Text style={{ fontWeight: 'bold' }}>Envoyer</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    bubble: { padding: 12, margin: 8, borderRadius: 15, maxWidth: '80%' },
    client: { backgroundColor: '#333', alignSelf: 'flex-start' },
    driver: { backgroundColor: '#CCFF00', alignSelf: 'flex-end' },
    inputArea: { flexDirection: 'row', padding: 15, borderTopWidth: 1, borderColor: '#222' },
    input: { flex: 1, color: '#FFF', fontSize: 16 },
    sendBtn: { backgroundColor: '#CCFF00', padding: 10, borderRadius: 8, marginLeft: 10 }
});