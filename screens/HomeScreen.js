// screens/HomeScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Image, FlatList } from 'react-native';

const serviceTypes = [
  { id: '1', title: 'Standard', time: '3 min', price: '$10', capacity: 4 },
  { id: '2', title: 'Comfort', time: '3 min', price: '$10', capacity: 4 },
  // Ajoutez d'autres services si nécessaire
];

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Where do you want to go?</Text>
      
      {/* Simulation d'entrées de localisation */}
      <View style={styles.inputContainer}>
        <TextInput placeholder="Add a pick-up location" style={styles.input} />
        <TextInput placeholder="Add your destination" style={styles.input} />
      </View>

      <FlatList
        data={serviceTypes}
        keyExtractor={(item) => item.id}
        horizontal
        renderItem={({ item }) => (
          <View style={styles.serviceCard}>
            <Text style={styles.serviceTitle}>{item.title}</Text>
            <Text>{item.time}</Text>
            <Text>{item.price}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  headerTitle: { color: '#FFF', fontSize: 28, fontWeight: 'bold', marginTop: 50 },
  inputContainer: { marginTop: 20 },
  input: { backgroundColor: '#333', color: '#FFF', padding: 15, borderRadius: 8, marginBottom: 10 },
  serviceCard: { backgroundColor: '#333', padding: 15, borderRadius: 10, marginRight: 10, width: 150 },
  serviceTitle: { color: '#FFF', fontWeight: 'bold' },
});