// app/_layout.tsx (Simplifié)
import { Slot } from 'expo-router';

export default function RootLayout() {
  return <Slot />; // Slot laisse passer le contenu de index.tsx (donc ton App.js)
}