import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { useSettingsStore } from '../store/settingsStore';
import { daysUntil } from '../utils/dateUtils';

interface Props {
  progressPercent: number;
  // Geriye dönük uyumluluk için isteğe bağlı
  daysLeft?: number;
  university?: string;
  department?: string;
}

export default function CountdownCard({ progressPercent }: Props) {
  const { yksDate, targetUniversity, targetDepartment } = useSettingsStore();
  const daysLeft = daysUntil(yksDate);
  const university = targetUniversity || 'Hedef Üni';
  const department = targetDepartment || 'Bölüm belirle';

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.daysNumber}>{daysLeft}</Text>
          <Text style={styles.daysLabel}>gün kaldı</Text>
        </View>
        <View style={styles.targetContainer}>
          <Text style={styles.targetLabel}>Hedef</Text>
          <Text style={styles.universityText}>{university}</Text>
          <Text style={styles.departmentText}>{department}</Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Genel İlerleme</Text>
          <Text style={styles.progressPercent}>%{progressPercent}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  daysNumber: {
    fontSize: 48,
    fontWeight: '700',
    color: Colors.white,
    lineHeight: 52,
  },
  daysLabel: {
    fontSize: 14,
    color: Colors.inactive,
    marginTop: 2,
  },
  targetContainer: {
    alignItems: 'flex-end',
  },
  targetLabel: {
    fontSize: 11,
    color: Colors.inactive,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  universityText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.white,
    textAlign: 'right',
  },
  departmentText: {
    fontSize: 13,
    color: Colors.inactive,
    textAlign: 'right',
    marginTop: 2,
  },
  progressSection: {},
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    color: Colors.inactive,
  },
  progressPercent: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.white,
  },
  progressTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 3,
  },
  progressFill: {
    height: 6,
    backgroundColor: Colors.white,
    borderRadius: 3,
  },
});
