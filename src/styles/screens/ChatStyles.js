import { StyleSheet } from 'react-native';
import { COLORS } from '../theme';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    paddingTop: 50, 
    paddingBottom: 20, 
    alignItems: 'center', 
    borderBottomWidth: 1, 
    borderBottomColor: COLORS.border 
  },
  headerTitle: { color: COLORS.text, fontSize: 18, fontWeight: 'bold' },
  list: { padding: 20 },
  msgBubble: { padding: 12, borderRadius: 18, marginBottom: 10, maxWidth: '80%' },
  myMsg: { alignSelf: 'flex-end', backgroundColor: COLORS.primary, borderBottomRightRadius: 2 },
  otherMsg: { alignSelf: 'flex-start', backgroundColor: COLORS.surfaceLight, borderBottomLeftRadius: 2 },
  myMsgText: { color: '#000', fontWeight: '500' },
  otherMsgText: { color: COLORS.text },
  inputContainer: { 
    flexDirection: 'row', 
    padding: 15, 
    alignItems: 'center', 
    backgroundColor: COLORS.surface 
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    color: COLORS.text,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10
  },
  sendBtn: { backgroundColor: COLORS.primary, padding: 10, borderRadius: 20 }
});