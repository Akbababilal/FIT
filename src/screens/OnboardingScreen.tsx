import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../constants/colors';
import { useSettingsStore, ExamFocus } from '../store/settingsStore';
import { daysUntil } from '../utils/dateUtils';

const EXAM_FOCUSES: ExamFocus[] = ['Sayısal', 'Sözel', 'Eşit Ağırlık', 'Dil'];

export default function OnboardingScreen() {
  const updateProfile = useSettingsStore((s) => s.updateProfile);

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [yksDate, setYksDate] = useState('2027-06-20');
  const [examFocus, setExamFocus] = useState<ExamFocus>('Sayısal');
  const [university, setUniversity] = useState('');
  const [department, setDepartment] = useState('');

  function finish() {
    updateProfile({
      name: name.trim() || 'Öğrenci',
      yksDate,
      examFocus,
      targetUniversity: university.trim(),
      targetDepartment: department.trim(),
      onboardingCompleted: true,
    });
  }

  const remaining = daysUntil(yksDate);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>

        {/* Adım 0 — Hoş geldin */}
        {step === 0 && (
          <View style={styles.centerContent}>
            <Text style={styles.bigEmoji}>🎯</Text>
            <Text style={styles.welcomeTitle}>YKS Pro'ya{'\n'}Hoş Geldin!</Text>
            <Text style={styles.welcomeSub}>
              Kişiselleştirilmiş çalışma planları, deneme analizleri ve konu takibi ile YKS'ye en iyi şekilde hazırlan.
            </Text>
            <TouchableOpacity style={styles.bigBtn} onPress={() => setStep(1)}>
              <Text style={styles.bigBtnText}>Başlayalım →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Adım 1 — Profil kur */}
        {step === 1 && (
          <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
            <Text style={styles.stepTitle}>Seni tanıyalım</Text>
            <Text style={styles.stepSub}>Bilgilerin kişiselleştirilmiş bir deneyim için kullanılır.</Text>

            <Text style={styles.label}>İsmin</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName}
              placeholder="Adın ve soyadın" placeholderTextColor={Colors.inactive} autoFocus />

            <Text style={styles.label}>YKS Tarihi</Text>
            <TextInput style={styles.input} value={yksDate} onChangeText={setYksDate}
              placeholder="YYYY-AA-GG" placeholderTextColor={Colors.inactive}
              keyboardType="numbers-and-punctuation" />
            {yksDate.length === 10 && (
              <Text style={styles.dateHint}>{remaining} gün kaldı</Text>
            )}

            <Text style={styles.label}>Sınav Türü</Text>
            <View style={styles.pillRow}>
              {EXAM_FOCUSES.map((f) => (
                <TouchableOpacity key={f}
                  style={[styles.pill, examFocus === f && styles.pillActive]}
                  onPress={() => setExamFocus(f)}>
                  <Text style={[styles.pillText, examFocus === f && styles.pillTextActive]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Hedef Üniversite (isteğe bağlı)</Text>
            <TextInput style={styles.input} value={university} onChangeText={setUniversity}
              placeholder="ör. ODTÜ" placeholderTextColor={Colors.inactive} />

            <Text style={styles.label}>Hedef Bölüm (isteğe bağlı)</Text>
            <TextInput style={styles.input} value={department} onChangeText={setDepartment}
              placeholder="ör. Bilgisayar Mühendisliği" placeholderTextColor={Colors.inactive} />

            <TouchableOpacity style={[styles.bigBtn, { marginTop: 32 }]} onPress={() => setStep(2)}>
              <Text style={styles.bigBtnText}>Devam Et →</Text>
            </TouchableOpacity>
            <View style={{ height: 40 }} />
          </ScrollView>
        )}

        {/* Adım 2 — Hazır */}
        {step === 2 && (
          <View style={styles.centerContent}>
            <Text style={styles.bigEmoji}>🚀</Text>
            <Text style={styles.welcomeTitle}>Her şey hazır!</Text>
            <Text style={styles.welcomeSub}>
              {name.trim() ? `Merhaba ${name.trim().split(' ')[0]}!` : 'Merhaba!'} Hedefine ulaşmak için her gün sistematik çalış.
            </Text>

            <View style={styles.tipCard}>
              <Text style={styles.tipTitle}>💡 İlk adım önerisi</Text>
              <Text style={styles.tipText}>
                • Akıllı Program ile bugünkü çalışma planını oluştur{'\n'}
                • Deneme girdikçe zayıf konuların otomatik belirlenir{'\n'}
                • Her gün serini kır!
              </Text>
            </View>

            <TouchableOpacity style={styles.bigBtn} onPress={finish}>
              <Text style={styles.bigBtnText}>Uygulamaya Gir</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Adım indikatörü */}
        {step > 0 && (
          <View style={styles.stepIndicator}>
            {[1, 2].map((s) => (
              <View key={s} style={[styles.stepDot, step >= s && styles.stepDotActive]} />
            ))}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  centerContent: {
    flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32,
  },
  bigEmoji: { fontSize: 72, marginBottom: 24 },
  welcomeTitle: {
    fontSize: 32, fontWeight: '800', color: Colors.primary, textAlign: 'center', marginBottom: 16,
  },
  welcomeSub: {
    fontSize: 15, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 40,
  },
  bigBtn: {
    backgroundColor: Colors.primary, borderRadius: 16, paddingHorizontal: 40, paddingVertical: 16,
  },
  bigBtnText: { fontSize: 17, fontWeight: '700', color: Colors.white },
  scroll: { flex: 1, paddingHorizontal: 24 },
  stepTitle: { fontSize: 28, fontWeight: '800', color: Colors.primary, marginTop: 32, marginBottom: 8 },
  stepSub: { fontSize: 14, color: Colors.textSecondary, marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '700', color: Colors.primary, marginTop: 20, marginBottom: 8 },
  input: {
    backgroundColor: Colors.surface, borderRadius: 12, borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: Colors.primary,
  },
  dateHint: { fontSize: 12, color: Colors.textSecondary, marginTop: 6 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  pillTextActive: { color: Colors.white },
  tipCard: {
    backgroundColor: '#FFFBEB', borderRadius: 16, padding: 16, borderWidth: 1,
    borderColor: '#FEF3C7', width: '100%', marginBottom: 32,
  },
  tipTitle: { fontSize: 14, fontWeight: '700', color: '#92400E', marginBottom: 8 },
  tipText: { fontSize: 13, color: '#78350F', lineHeight: 20 },
  stepIndicator: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingBottom: 20 },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.border },
  stepDotActive: { backgroundColor: Colors.primary },
});
