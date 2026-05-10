import { StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '../theme';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  overlay: {
    position: 'absolute',
    top: 50,
    width: '100%',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  searchBar: {
    backgroundColor: 'rgba(0,0,0,0.9)',
    padding: 15,
    borderRadius: 12,
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  searchText: { color: COLORS.primary, fontSize: 16 },
  backButton: {
    alignSelf: 'flex-start',
    marginTop: 10,
    backgroundColor: COLORS.background,
    padding: 10,
    borderRadius: 8,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: COLORS.surfaceLight,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 25,
  },
  requestButton: {
    backgroundColor: COLORS.primary,
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
  },
  requestText: { color: '#000', fontWeight: '900', fontSize: 16 }
});