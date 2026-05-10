import { StyleSheet } from 'react-native';
import { COLORS } from '../theme';

export default StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#000000', 
    paddingTop: 50 
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 10,
    marginTop: 10,
  },
  welcomeText: { 
    color: '#888888', // Gris pour le "Bonjour"
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1
  },
  statusText: { 
    color: '#FFFFFF', // Blanc pur pour le nom/statut
    fontSize: 22, 
    fontWeight: "bold",
    marginTop: 2
  },
  // Barre supérieure
  topBar: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    paddingHorizontal: 20, 
    marginBottom: 20 
  },
  greeting: { 
    color: '#888', 
    fontSize: 14 
  },
  driverName: { 
    color: '#FFFFFF', // Blanc pur
    fontSize: 22, 
    fontWeight: "bold" 
  },

  // Stats (Note, Gains, etc.)
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#111',
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#222'
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: '#CCFF00', // Jaune Taxi-ko
    fontSize: 18,
    fontWeight: 'bold'
  },
  statLabel: {
    color: '#AAA',
    fontSize: 12,
    marginTop: 5
  },

  // Section des demandes
  listSection: {
    flex: 1,
    paddingHorizontal: 20
  },
  sectionTitle: {
    color: '#FFFFFF', // Blanc pur
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15
  },

  // Carte de demande (Request Card)
  requestCard: { 
    backgroundColor: "#111", 
    borderRadius: 20, 
    padding: 15, 
    marginBottom: 15, 
    borderWidth: 1, 
    borderColor: "#222" 
  },
  userName: { 
    color: "#FFFFFF", // Blanc pur
    fontSize: 16, 
    fontWeight: "bold" 
  },
  distanceText: { 
    color: "#CCFF00", 
    fontSize: 12, 
    fontWeight: '600' 
  },
  priceTag: { 
    color: "#FFFFFF", 
    fontSize: 16, 
    fontWeight: "bold",
    marginLeft: 'auto'
  },
  
  // Détails du trajet
  destinationRow: { 
    flexDirection: "row", 
    marginTop: 15, 
    backgroundColor: "#000", 
    padding: 12, 
    borderRadius: 15 
  },
  routeText: { 
    color: "#FFFFFF", // Blanc pur
    fontSize: 13 
  },

  // Boutons d'action
  actionButtons: { 
    flexDirection: "row", 
    marginTop: 15, 
    gap: 10 
  },
  acceptButton: { 
    flex: 2, 
    backgroundColor: "#CCFF00", 
    padding: 14, 
    borderRadius: 12, 
    alignItems: "center" 
  },
  acceptText: { 
    color: "#000", 
    fontWeight: "900" 
  },
  declineButton: { 
    flex: 1, 
    padding: 14, 
    alignItems: "center" 
  },
  declineText: { 
    color: "#FF4444", 
    fontWeight: 'bold' 
  },

  // État Hors Ligne
  offlineView: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginTop: 50
  },
  offlineText: { 
    color: '#666', 
    textAlign: 'center', 
    marginTop: 20,
    fontSize: 16
  },

  // Overlay de chargement
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center'
  }
});