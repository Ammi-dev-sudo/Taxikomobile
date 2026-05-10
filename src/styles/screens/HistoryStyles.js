import { StyleSheet } from 'react-native';
import { COLORS } from '../theme';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 50 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 15 },
  title: { color: COLORS.text, fontSize: 24, fontWeight: 'bold', marginLeft: 10 },
  tabBar: { flexDirection: 'row', marginBottom: 10 },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  activeTabItem: { borderBottomWidth: 3, borderBottomColor: COLORS.primary },
  tabLabel: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '900' },
  activeTabLabel: { color: COLORS.primary },
  rideCard: { 
    backgroundColor: COLORS.surface, 
    borderRadius: 20, 
    padding: 20, 
    marginBottom: 15, 
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border
  },
  rideInfo: { flex: 1 },
  locationText: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  dateText: { color: COLORS.textSecondary, fontSize: 11, marginTop: 5 },
  chatBtn: { 
    backgroundColor: COLORS.primary, 
    padding: 10, 
    borderRadius: 12 
  }
});