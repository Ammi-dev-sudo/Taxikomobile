import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const COLORS = {
  primary: "#CCFF00",    // Jaune Taxi-ko
  background: "#000000", // Noir profond
  surface: "#111111",    // Gris très foncé pour les cartes
  surfaceLight: "#1A1A1A",
  text: "#FFFFFF",
  textSecondary: "#888888",
  textMuted: "#555555",
  border: "#222222",
  error: "#FF4444",
  success: "#44FF44"
};

export const SIZES = {
  width,
  height,
  padding: 20,
  radius: 15,
  radiusLarge: 25
};