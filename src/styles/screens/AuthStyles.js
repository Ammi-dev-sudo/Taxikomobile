import { StyleSheet } from 'react-native';
import { COLORS, SIZES } from '../theme';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  formContainer: { flex: 1, justifyContent: "center", padding: 30 },
  roleBadge: {
    color: COLORS.primary,
    fontWeight: "bold",
    letterSpacing: 2,
    marginBottom: 5,
  },
  header: { color: COLORS.text, fontSize: 36, fontWeight: "bold", marginBottom: 30 },
  input: {
    backgroundColor: COLORS.surfaceLight,
    color: COLORS.text,
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#333",
  },
  mainButton: {
    backgroundColor: COLORS.primary,
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { color: "#000", fontWeight: "bold", fontSize: 18 },
  switchButton: { marginTop: 25, alignItems: "center" },
  switchText: { color: COLORS.textSecondary, fontSize: 14 },
  logoSmall: { 
    width: 200, // Taille réduite (au lieu de 200)
    height: 150,  
  },
});