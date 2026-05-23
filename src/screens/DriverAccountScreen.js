import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLanguage } from "../hooks/useLanguage";

export default function DriverAccountScreen({ route, navigation }) {
  const { rideId } = route.params || {};
  const { t } = useLanguage();

  // États du Profil
  const [driverName, setDriverName] = useState("");
  const [myEmail, setMyEmail] = useState("");
  const [carMarque, setCarMarque] = useState("");
  const [carPlaque, setCarPlaque] = useState("");
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);

  // États du Chat & Compteur
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [elapsedTime, setElapsedTime] = useState("00:00");
  const [currentPrice, setCurrentPrice] = useState(0);
  const API_URL = "http://192.168.1.69:3000";

  useEffect(() => {
    const init = async () => {
      const email = await AsyncStorage.getItem("userEmail");
      const name = await AsyncStorage.getItem("userName");
      setMyEmail(email || "");
      setDriverName(name || t("driver"));
      if (email) loadVehicleInfo(email);
    };
    init();
  }, []);

  const loadVehicleInfo = async (email) => {
    try {
      const res = await fetch(`${API_URL}/api/vehicle/${email}`);
      const data = await res.json();
      if (data.success && data.vehicle) {
        setCarMarque(data.vehicle.model || "");
        setCarPlaque(data.vehicle.license_plate || "");
        if (data.vehicle.vehicle_photo)
          setPhoto(`${API_URL}${data.vehicle.vehicle_photo}`);
      }
    } catch (e) {
      console.log("Erreur :", e);
    }
  };

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!result.canceled) setPhoto(result.assets[0].uri);
  };

  const updateCarInfo = async () => {
    setSaving(true);
    const formData = new FormData();
    formData.append("email", myEmail);
    formData.append("model", carMarque);
    formData.append("plate", carPlaque);

    try {
      const res = await fetch(`${API_URL}/api/vehicle`, {
        method: "POST",
        body: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });
      Alert.alert("Succès", "Informations enregistrées !");
    } catch (e) {
      Alert.alert("Erreur", "Connexion impossible.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(t("logoutTitle"), t("logoutMessage"), [
      { text: t("no") },
      {
        text: t("yes"),
        onPress: async () => {
          await AsyncStorage.clear();
          navigation.replace("UserType");
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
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
            <View style={styles.editBadge}>
              <Ionicons name="camera" size={20} color="#000" />
            </View>
          </TouchableOpacity>
          <Text style={styles.driverNameText}>{driverName}</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>{t("taxiBrand")}</Text>
          <TextInput
            style={styles.input}
            value={carMarque}
            onChangeText={setCarMarque}
            placeholder={t("taxiBrand")}
            placeholderTextColor="#444"
          />

          <Text style={styles.label}>{t("plateNumber")}</Text>
          <TextInput
            style={styles.input}
            value={carPlaque}
            onChangeText={setCarPlaque}
            placeholder={t("plateNumber")}
            placeholderTextColor="#444"
          />

          <TouchableOpacity
            style={styles.saveBtn}
            onPress={updateCarInfo}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.saveBtnText}>{t("save")}</Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#FF4444" />
          <Text style={styles.logoutText}>{t("logoutTitle")}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  scrollContainer: { padding: 20 },
  backButton: { marginBottom: 20 },
  profileHeader: { alignItems: "center", marginBottom: 30 },
  profileImg: { width: 120, height: 120, borderRadius: 60 },
  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#CCFF00",
    padding: 5,
    borderRadius: 15,
  },
  driverNameText: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 10,
  },
  formCard: { backgroundColor: "#111", padding: 20, borderRadius: 15 },
  label: {
    color: "#CCFF00",
    marginBottom: 5,
    fontSize: 13,
    fontWeight: "bold",
  },
  input: {
    backgroundColor: "#1A1A1A",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    color: "#FFF",
  },
  saveBtn: {
    backgroundColor: "#CCFF00",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  saveBtnText: { fontWeight: "bold", color: "#000" },
  logoutBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 40,
  },
  logoutText: { color: "#FF4444", fontWeight: "bold", marginLeft: 10 },
});
