import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ChatScreen({ route }) {
  const { rideId, driverEmail } = route.params; // Passer ces infos via la navigation
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [myEmail, setMyEmail] = useState('');

  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => {
    getUserEmail();
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000); // Rafraîchir toutes les 3s
    return () => clearInterval(interval);
  }, []);

  const getUserEmail = async () => {
    const email = await AsyncStorage.getItem('userEmail');
    setMyEmail(email);
  };

  const fetchMessages = async () => {
    try {
      const response = await fetch(`${API_URL}/api/messages/${rideId}`);
      const data = await response.json();
      if (data.success) setMessages(data.messages);
    } catch (e) { console.error(e); }
  };

  const sendMessage = async () => {
    if (inputText.trim() === '') return;

    try {
      await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ride_id: rideId,
          sender_email: myEmail,
          text: inputText
        })
      });
      setInputText('');
      fetchMessages();
    } catch (e) { console.error(e); }
  };

  const renderItem = ({ item }) => (
    <View style={[
      styles.msgBubble, 
      item.sender_email === myEmail ? styles.myMsg : styles.otherMsg
    ]}>
      <Text style={item.sender_email === myEmail ? styles.myMsgText : styles.otherMsgText}>
        {item.text}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chat avec Chauffeur</Text>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Écrivez un message..."
          placeholderTextColor="#666"
          value={inputText}
          onChangeText={setInputText}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Ionicons name="send" size={24} color="#000" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: { paddingTop: 50, paddingBottom: 20, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#222' },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  list: { padding: 20 },
  msgBubble: { padding: 12, borderRadius: 20, marginBottom: 10, maxWidth: '80%' },
  myMsg: { alignSelf: 'flex-end', backgroundColor: '#CCFF00', borderBottomRightRadius: 2 },
  otherMsg: { alignSelf: 'flex-start', backgroundColor: '#222', borderBottomLeftRadius: 2 },
  myMsgText: { color: '#000', fontWeight: '500' },
  otherMsgText: { color: '#FFF' },
  inputContainer: { flexDirection: 'row', padding: 15, alignItems: 'center', backgroundColor: '#111' },
  input: { flex: 1, backgroundColor: '#222', color: '#FFF', borderRadius: 25, paddingHorizontal: 20, height: 45, marginRight: 10 },
  sendBtn: { backgroundColor: '#CCFF00', width: 45, height: 45, borderRadius: 22.5, justifyContent: 'center', alignItems: 'center' }
});