import { StyleSheet, Dimensions } from 'react-native';
import { COLORS, SIZES } from '../theme';

// On récupère la hauteur de l'écran proprement
const { height } = Dimensions.get('window');

export default StyleSheet.create({
  // HEADER
headerRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  paddingHorizontal: 20,
  marginBottom: 20,
  marginTop: 10,
},

logoContainer: {
  flex: 1,
  paddingRight: 10,
},
logoImage: {
  width: 80,
  height: 78,
  marginBottom: 10,
},

bigTitle: {
  color: '#FFFFFF',
  fontSize: 30,
  fontWeight: '900',
  lineHeight: 36,
  flexShrink: 1,
},

smallSubtitle: {
  color: '#999',
  fontSize: 15,
  marginTop: 5,
},

historyBtn: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#1A1A1A',
  paddingHorizontal: 14,
  paddingVertical: 10,
  borderRadius: 14,
  marginTop: 10,
  alignSelf: 'flex-start',
},

historyBtnText: {
  color: '#FFFFFF',
  marginLeft: 6,
  fontWeight: '600',
  fontSize: 14,
  alignSelf: 'flex-start',
},
// SEARCH BOX MODERNE
searchBox: {
  backgroundColor: '#111111',
  marginHorizontal: 20,
  borderRadius: 24,
  paddingVertical: 10,
  paddingHorizontal: 16,
  borderWidth: 1,
  borderColor: '#1F1F1F',
  shadowColor: '#000',
  shadowOpacity: 0.25,
  shadowRadius: 10,
  elevation: 5,
},

inputRow: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingVertical: 18,
},

inputText: {
  flex: 1,
  color: '#FFFFFF',
  fontSize: 16,
  fontWeight: '600',
  marginLeft: 14,
},

placeholder: {
  color: '#777777',
  fontWeight: '500',
},

line: {
  height: 1,
  backgroundColor: '#222222',
  marginLeft: 32,
},
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 50 },
  header: { paddingHorizontal: 25, marginBottom: 20 },
  welcomeText: { color: COLORS.textSecondary, fontSize: 14 },
  userName: { color: COLORS.text, fontSize: 24, fontWeight: 'bold' },
  searchSection: { paddingHorizontal: 25, marginBottom: 25 },
  inputBox: {
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  inputText: { color: COLORS.text, marginLeft: 10, fontSize: 15 },
  sectionTitle: { color: '#555', marginLeft: 25, marginVertical: 15, fontSize: 11, fontWeight: '900' },
  card: { width: 190, backgroundColor: COLORS.surface, borderRadius: 25, marginRight: 15, padding: 15, height: 210 },
  cardSelected: { backgroundColor: COLORS.primary },
  imageContainer: { width: '100%', height: 110, justifyContent: 'center', alignItems: 'center' },
  carImage: { width: '100%', height: '100%', borderRadius: 15 },
  driverName: { color: COLORS.text, fontWeight: 'bold', marginTop: 10 },
  textSelected: { color: '#000' },
  plateText: { color: COLORS.primary, fontSize: 12 },
  
  // Styles du Modal (Sélection des quartiers)
  modalContent: { 
    backgroundColor: '#111', 
    height: height * 0.7, 
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    padding: 20 
  },
  itemQuartier: { 
    padding: 18, 
    borderBottomWidth: 1, 
    borderBottomColor: '#222' 
  },
  textQuartier: { 
    color: '#FFFFFF', // Texte en blanc pour la lisibilité
    fontSize: 16,
    fontWeight: '500'
  },
  listContent: { 
    paddingLeft: 20, 
    paddingBottom: 150 // Augmentez le padding pour laisser de la place au bouton
  },

  // LE BOUTON DE RÉSERVATION
  mainBookBtn: {
    position: 'absolute',
    bottom: 30, // Fixé en bas de l'écran
    left: 20,
    right: 20,
    backgroundColor: '#CCFF00', // Jaune Taxi-ko
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5, // Ombre sur Android
    shadowColor: '#000', // Ombre sur iOS
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    zIndex: 10, // S'assure qu'il passe au-dessus de tout
  },

  mainBookBtnText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1
  },

  // Si vous utilisez un ActivityIndicator à l'intérieur
  loadingIndicator: {
    color: '#000'
  }
});