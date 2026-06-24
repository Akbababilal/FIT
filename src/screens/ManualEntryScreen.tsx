import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, TextInput, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { KARAAGAC_TYT_MOCK } from '../constants/answerKeys';
import { calculateResults } from '../services/groqService';
import { useExamStore } from '../store/examStore';

interface Props {
  route: { params: { examType: string } };
  navigation: any;
}

const OPTS = ['A', 'B', 'C', 'D', 'E', '-'];

export default function ManualEntryScreen({ route, navigation }: Props) {
  const totalQ = 120;
  const [answers, setAnswers] = useState<string[]>(Array(totalQ).fill('-'));
  const addExam = useExamStore((s) => s.addExam);

  const setAnswer = (index: number, val: string) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const submit = () => {
    const userAnswers = answers.map((a) => (a === '-' ? 'BOŞ' : a));
    const result = calculateResults(userAnswers, KARAAGAC_TYT_MOCK, 'Manuel');
    addExam(result);
    navigation.navigate('Confidence', { result });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Manuel Giriş</Text>
        <TouchableOpacity onPress={submit}>
          <Text style={styles.doneBtn}>Hesapla</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.hint}>Her soru için cevabını seç. "-" = Boş bıraktım.</Text>
        {Array.from({ length: totalQ }, (_, i) => (
          <View key={i} style={styles.qRow}>
            <Text style={styles.qNum}>{i + 1}.</Text>
            <View style={styles.optRow}>
              {OPTS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[styles.optBtn, answers[i] === opt && styles.optBtnActive]}
                  onPress={() => setAnswer(i, opt)}
                >
                  <Text style={[styles.optText, answers[i] === opt && styles.optTextActive]}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  title: { fontSize: 17, fontWeight: '700', color: Colors.primary },
  doneBtn: { fontSize: 15, fontWeight: '700', color: Colors.primary },
  content: { padding: 16 },
  hint: { fontSize: 13, color: Colors.textSecondary, marginBottom: 16 },
  qRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  qNum: { width: 32, fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  optRow: { flexDirection: 'row', gap: 6, flex: 1 },
  optBtn: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
  },
  optBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  optText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  optTextActive: { color: Colors.white },
});
