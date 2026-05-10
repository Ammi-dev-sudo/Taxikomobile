import { StyleSheet } from 'react-native';
import { COLORS } from '../theme';

export default StyleSheet.create({
  title: { color: COLORS.text, fontSize: 32, fontWeight: 'bold', textAlign: 'center' },
  subtitle: { color: COLORS.textSecondary, fontSize: 16, textAlign: 'center', marginTop: 10, marginBottom: 40 },
  modeCard: { 
    backgroundColor: COLORS.surfaceLight, 
    padding: 30, 
    borderRadius: 25, 
    alignItems: 'center', 
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  modeText: { color: COLORS.text, fontSize: 18, fontWeight: 'bold', marginTop: 15 },
  logoAuth: { width: 200, height: 200, marginBottom: 20 },
  container: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  logoContainer: {
    alignItems: 'center',
    marginTop: 60, // Espace par rapport au haut de l'écran
    marginBottom: 30, // Espace avant les formulaires
  },
  logoSmall: { 
    width: 200, // Taille réduite (au lieu de 200)
    height: 100,  
  },
  welcomeTextSmall: { 
    color: '#CCFF00', 
    fontSize: 30, // Taille réduite (au lieu de 24)
    fontWeight: '500', 
    marginTop: 5,
    letterSpacing: 1 
  }
});