import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { ExamResult, ConfidencePrediction } from '../types/exam';

interface Props {
  route: { params: { result: ExamResult } };
  navigation: any;
}

export default function ConfidenceScreen({ route, navigation }: Props) {
  const { result } = route.params;

  const [predictions, setPredictions] = useState<Record<string, number>>(
    Object.fromEntries(result.sections.map((s) => [s.subject, 0])),
  );

  function adjust(subject: string, delta: number) {
    setPredictions((prev) => {
      const max = result.sections.find((s) => s.subject === subject)!.questionCount;
      const minVal = -Math.floor(max / 4);
      const next = Math.min(max, Math.max(minVal, (prev[subject] ?? 0) + delta));
      return { ...prev, [subject]: next };
    });
  }

  function reveal() {
    const confidencePredictions: ConfidencePrediction[] = result.sections.map((s) => ({
      subject: s.subject,
      predictedNet: predictions[s.subject] ?? 0,
    }));
    navigation.replace('ExamResult', {
      result: { ...result, confidencePredictions },
    });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.replace('ExamResult', { result })} style={styles.skipBtn}>
          <Text style={styles.skipText}>Atla</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>Ego Testi</Text>
          <Text style={styles.subtitle}>Sonuçları görmeden önce tahmin et</Text>
        </View>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="eye-off-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.cardHint}>Sonuçlar gizli — sadece tahminini gir</Text>
          </View>

          {result.sections.map((sec) => {
            const val = predictions[sec.subject] ?? 0;
            return (
              <View key={sec.subject} style={styles.row}>
                <Text style={styles.subject}>{sec.subject}</Text>
                <View style={styles.stepper}>
                  <TouchableOpacity
                    onPress={() => adjust(sec.subject, -1)}
                    style={styles.stepBtn}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="remove" size={18} color={Colors.primary} />
                  </TouchableOpacity>
                  <Text style={styles.stepValue}>{val}</Text>
                  <TouchableOpacity
                    onPress={() => adjust(sec.subject, 1)}
                    style={styles.stepBtn}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="add" size={18} color={Colors.primary} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        <Text style={styles.hint}>
          Max: her dersin toplam soru sayısı kadar net yapılabilir.
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.revealBtn} onPress={reveal} activeOpacity={0.85}>
          <Text style={styles.revealText}>Sonuçları Gör</Text>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  skipBtn: { width: 48, alignItems: 'flex-start' },
  skipText: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  headerCenter: { flex: 1, alignItems: 'center' },
  title: { fontSize: 17, fontWeight: '800', color: Colors.primary },
  subtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  content: { padding: 16, paddingBottom: 24 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cardHint: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  subject: { fontSize: 15, fontWeight: '600', color: Colors.primary, flex: 1 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepValue: {
    width: 44,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
  },
  hint: {
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 12,
  },
  footer: {
    padding: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  revealBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  revealText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
