import { StyleSheet } from 'react-native';
import { COLORS } from '../theme';

export default StyleSheet.create({
  title: { color: COLORS.text, fontSize: 32, fontWeight: 'bold', textAlign: 'center' },
  subtitle: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', marginTop: 10, marginBottom: 20 },
  modeCard: {
    backgroundColor: COLORS.surfaceLight,
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  modeText: { color: COLORS.text, fontSize: 16, fontWeight: 'bold', marginTop: 10 },
  logoAuth: { width: 200, height: 200, marginBottom: 20 },
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 10,
  },
  logoSmall: {
    width: 130,
    height: 65,
  },
  welcomeTextSmall: {
    color: '#CCFF00',
    fontSize: 20,
    fontWeight: '500',
    marginTop: 5,
    letterSpacing: 0.5
  },
  cardContainer: {
    width: '100%',
    marginTop: 15,
  },
  languageContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 10,
  },
  languageButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#CCFF00',
    backgroundColor: 'transparent',
  },
  languageButtonActive: {
    backgroundColor: '#CCFF00',
  },
  languageButtonText: {
    color: '#CCFF00',
    fontSize: 11,
    fontWeight: '600',
  },
  languageButtonTextActive: {
    color: '#000',
  },
});