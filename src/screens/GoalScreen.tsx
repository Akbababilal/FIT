import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { useSettingsStore, ExamFocus } from '../store/settingsStore';
import { formatTurkishDate, daysUntil } from '../utils/dateUtils';

const EXAM_FOCUSES: ExamFocus[] = ['Sayısal', 'Sözel', 'Eşit Ağırlık', 'Dil'];

export default function GoalScreen({ navigation }: any) {
  const settings = useSettingsStore();
  const updateProfile = useSettingsStore((s) => s.updateProfile);

  const [name, setName] = useState(settings.name);
  const [yksDate, setYksDate] = useState(settings.yksDate);
  const [examFocus, setExamFocus] = useState<ExamFocus>(settings.examFocus);
  const [university, setUniversity] = useState(settings.targetUniversity);
  const [department, setDepartment] = useState(settings.targetDepartment);
  const [tytNet, setTytNet] = useState(String(settings.targetTYTNet));
  const [aytNet, setAytNet] = useState(String(settings.targetAYTNet));

  function handleSave() {
    const parsedTyt = parseFloat(tytNet) || 0;
    const parsedAyt = parseFloat(aytNet) || 0;
    if (!name.trim()) {
      Alert.alert('Uyarı', 'İsim boş bırakılamaz.');
      return;
    }
    updateProfile({
      name: name.trim(),
      yksDate,
      examFocus,
      targetUniversity: university.trim(),
      targetDepartment: department.trim(),
      targetTYTNet: Math.min(120, Math.max(0, parsedTyt)),
      targetAYTNet: Math.min(80, Math.max(0, parsedAyt)),
    });
    Alert.alert('', 'Kaydedildi ✓', [{ text: 'Tamam', onPress: () => navigation.goBack() }]);
  }

  const remaining = daysUntil(yksDate);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hedef & YKS Tarihi</Text>
        <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>Kaydet</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* İsim */}
          <Text style={styles.label}>İsmin</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Adın ve soyadın"
            placeholderTextColor={Colors.inactive}
          />

          {/* YKS Tarihi */}
          <Text style={styles.label}>YKS Tarihi</Text>
          <TextInput
            style={styles.input}
            value={yksDate}
            onChangeText={setYksDate}
            placeholder="YYYY-AA-GG (ör. 2027-06-21)"
            placeholderTextColor={Colors.inactive}
            keyboardType="numbers-and-punctuation"
          />
          {yksDate.length === 10 && (
            <Text style={styles.datePreview}>
              {formatTurkishDate(yksDate)} · {remaining} gün kaldı
            </Text>
          )}

          {/* Sınav türü */}
          <Text style={styles.label}>Sınav Türü</Text>
          <View style={styles.pillRow}>
            {EXAM_FOCUSES.map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.pill, examFocus === f && styles.pillActive]}
                onPress={() => setExamFocus(f)}
              >
                <Text style={[styles.pillText, examFocus === f && styles.pillTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Hedef üniversite */}
          <Text style={styles.label}>Hedef Üniversite</Text>
          <TextInput
            style={styles.input}
            value={university}
            onChangeText={setUniversity}
            placeholder="ör. ODTÜ"
            placeholderTextColor={Colors.inactive}
          />

          {/* Hedef bölüm */}
          <Text style={styles.label}>Hedef Bölüm</Text>
          <TextInput
            style={styles.input}
            value={department}
            onChangeText={setDepartment}
            placeholder="ör. Bilgisayar Mühendisliği"
            placeholderTextColor={Colors.inactive}
          />

          {/* Net hedefleri */}
          <View style={styles.netRow}>
            <View style={styles.netField}>
              <Text style={styles.label}>Hedef TYT Net</Text>
              <TextInput
                style={styles.input}
                value={tytNet}
                onChangeText={setTytNet}
                keyboardType="decimal-pad"
                placeholder="100"
                placeholderTextColor={Colors.inactive}
              />
            </View>
            <View style={styles.netField}>
              <Text style={styles.label}>Hedef AYT Net</Text>
              <TextInput
                style={styles.input}
                value={aytNet}
                onChangeText={setAytNet}
                keyboardType="decimal-pad"
                placeholder="75"
                placeholderTextColor={Colors.inactive}
              />
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: Colors.primary },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: Colors.primary,
  },
  saveBtnText: { fontSize: 13, fontWeight: '700', color: Colors.white },
  scroll: { flex: 1, paddingHorizontal: 20 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 20,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.primary,
  },
  datePreview: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 6,
    marginLeft: 4,
  },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  pillTextActive: { color: Colors.white },
  netRow: { flexDirection: 'row', gap: 12 },
  netField: { flex: 1 },
});
