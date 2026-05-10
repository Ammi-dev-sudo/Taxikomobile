import { StyleSheet } from 'react-native';
import { COLORS } from '../theme';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 40 },
  photoPicker: {
    width: '100%',
    height: 180,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20
  },
  previewImg: { width: '100%', height: '100%', borderRadius: 20 },
  inputGroup: { marginBottom: 20, paddingHorizontal: 20 },
  label: { color: COLORS.textSecondary, fontSize: 12, marginBottom: 8, fontWeight: 'bold' },
  input: { 
    backgroundColor: COLORS.surface, 
    borderRadius: 12, 
    padding: 15, 
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10
  }
});