import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { SUBJECTS } from '../constants/subjects';
import { useExamStore } from '../store/examStore';
import { useScheduleStore } from '../store/scheduleStore';
import { WeakTopic } from '../types/exam';
import {
  generateSchedule,
  getWeakSubjectIds,
  BreakRule,
  GeneratedTask,
} from '../utils/scheduleGenerator';
import { Task } from '../constants/mockData';

// ── Sabitler ─────────────────────────────────────────────────────────────────

const WHOLE_HOURS = [1, 2, 3, 4, 5, 6, 7, 8];
const MINUTE_STEPS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

const BREAK_OPTIONS: Array<{ value: BreakRule; label: string; sub: string }> = [
  { value: 'none',  label: 'Mola yok',             sub: 'Kesintisiz çalış' },
  { value: '45-10', label: 'Her 45 dk\'da 10 dk',  sub: 'Kısa ve sık mola' },
  { value: '60-15', label: 'Her 60 dk\'da 15 dk',  sub: 'Pomodoro benzeri' },
  { value: '90-20', label: 'Her 90 dk\'da 20 dk',  sub: 'Uzun çalışma blokları' },
];

// ── Yardımcılar ──────────────────────────────────────────────────────────────

function defaultStartHourMinute(): [number, number] {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 15);
  let m = Math.ceil(now.getMinutes() / 5) * 5;
  let h = now.getHours();
  if (m >= 60) { h = (h + 1) % 24; m = 0; }
  return [h, m];
}

function formatHours(h: number): string {
  const whole = Math.floor(h);
  const half = h % 1 !== 0;
  return half ? `${whole} saat 30 dk` : `${whole} saat`;
}

// ── Adım Göstergesi ──────────────────────────────────────────────────────────

function StepIndicator({ current }: { current: number }) {
  return (
    <View style={styles.stepRow}>
      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <View style={[styles.stepLine, i <= current && styles.stepLineActive]} />
          )}
          <View style={[styles.stepDot, i <= current && styles.stepDotActive]} />
        </React.Fragment>
      ))}
    </View>
  );
}

// ── Ana Bileşen ───────────────────────────────────────────────────────────────

export default function SmartScheduleScreen({ navigation }: any) {
  // exams: kararlı referans, her render'da yeni dizi dönmez
  const exams = useExamStore((s) => s.exams);
  const replaceTasks = useScheduleStore((s) => s.replaceTasks);

  const weakTopics = useMemo<WeakTopic[]>(() => {
    const map: Record<string, WeakTopic> = {};
    exams.forEach((exam) => {
      exam.weakTopics.forEach((wt) => {
        if (!map[wt.topicId]) map[wt.topicId] = { ...wt, count: 0, questionNumbers: [] };
        map[wt.topicId].count += wt.count;
      });
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 6);
  }, [exams]);

  const weakSubjectIds = useMemo(
    () => getWeakSubjectIds(weakTopics),
    [weakTopics]
  );

  // Adım durumu
  const [step, setStep] = useState(0);
  const [isPreview, setIsPreview] = useState(false);

  // Adım 1 — Süre
  const [hours, setHours] = useState(3);

  // Adım 2 — Dersler
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(() =>
    weakSubjectIds.length > 0 ? weakSubjectIds : SUBJECTS.map((s) => s.id)
  );

  // Adım 3 — Başlangıç saati
  const [[startHour, startMinute], setStartTime] = useState<[number, number]>(
    defaultStartHourMinute
  );

  // Adım 4 — Mola
  const [breakRule, setBreakRule] = useState<BreakRule>('45-10');

  // Oluşturulan program
  const [generatedTasks, setGeneratedTasks] = useState<GeneratedTask[]>([]);

  // ── Eylemler ────────────────────────────────────────────────────────────────

  const totalMinutes = Math.round(hours * 60);
  const startTimeStr = `${String(startHour).padStart(2, '0')}:${String(startMinute).padStart(2, '0')}`;

  function goNext() {
    if (step < 3) {
      setStep(step + 1);
    } else {
      const tasks = generateSchedule({
        totalMinutes,
        selectedSubjects,
        startTime: startTimeStr,
        breakRule,
        weakSubjectIds,
      });
      setGeneratedTasks(tasks);
      setIsPreview(true);
    }
  }

  function goBack() {
    if (isPreview) {
      setIsPreview(false);
    } else if (step > 0) {
      setStep(step - 1);
    } else {
      navigation.goBack();
    }
  }

  function handleApply() {
    const today = new Date().toISOString().split('T')[0];
    const tasks: Task[] = generatedTasks.map((gt, i) => ({
      id: String(Date.now() + i),
      time: gt.time,
      subject: gt.subject,
      duration: gt.duration,
      source: gt.source,
      color: gt.color,
      completed: false,
      date: today,
      subjectId: gt.subjectId,
    }));
    replaceTasks(tasks);
    navigation.goBack();
  }

  function toggleSubject(id: string) {
    setSelectedSubjects((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function toggleAll() {
    setSelectedSubjects((prev) =>
      prev.length === SUBJECTS.length ? [] : SUBJECTS.map((s) => s.id)
    );
  }

  function adjustHours(delta: number) {
    setHours((h) => Math.min(8, Math.max(0.5, h + delta)));
  }

  function adjustHour(delta: number) {
    setStartTime(([h, m]) => [((h + delta + 24) % 24), m]);
  }

  function adjustMinute(delta: number) {
    setStartTime(([h, m]) => {
      const idx = MINUTE_STEPS.indexOf(m);
      const newIdx = (idx + delta + MINUTE_STEPS.length) % MINUTE_STEPS.length;
      return [h, MINUTE_STEPS[newIdx]];
    });
  }

  // ── Render: Adım 1 ─ Süre ────────────────────────────────────────────────

  function renderStep0() {
    return (
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>Kaç saat çalışacaksın?</Text>

        <View style={styles.bigDisplay}>
          <Text style={styles.bigNumber}>{formatHours(hours)}</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillRow}
          style={styles.pillScroll}
        >
          {WHOLE_HOURS.map((h) => (
            <TouchableOpacity
              key={h}
              style={[styles.hourPill, hours === h && styles.hourPillActive]}
              onPress={() => setHours(h)}
            >
              <Text
                style={[styles.hourPillText, hours === h && styles.hourPillTextActive]}
              >
                {h} sa
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.fineTuneRow}>
          <TouchableOpacity
            style={styles.fineTuneBtn}
            onPress={() => adjustHours(-0.5)}
            disabled={hours <= 0.5}
          >
            <Text style={[styles.fineTuneBtnText, hours <= 0.5 && styles.fineTuneBtnDisabled]}>
              − 30 dk
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.fineTuneBtn}
            onPress={() => adjustHours(0.5)}
            disabled={hours >= 8}
          >
            <Text style={[styles.fineTuneBtnText, hours >= 8 && styles.fineTuneBtnDisabled]}>
              + 30 dk
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ── Render: Adım 2 ─ Dersler ─────────────────────────────────────────────

  function renderStep1() {
    const allSelected = selectedSubjects.length === SUBJECTS.length;
    return (
      <View style={[styles.stepContent, { flex: 1 }]}>
        <Text style={styles.stepTitle}>Hangi dersler olsun?</Text>

        <TouchableOpacity style={styles.selectAllBtn} onPress={toggleAll}>
          <Text style={styles.selectAllBtnText}>
            {allSelected ? 'Seçimi Kaldır' : 'Hepsini Seç'}
          </Text>
        </TouchableOpacity>

        <FlatList
          data={SUBJECTS}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          style={styles.subjectList}
          renderItem={({ item }) => {
            const isSelected = selectedSubjects.includes(item.id);
            const isWeak = weakSubjectIds.includes(item.id);
            const examLabel = item.aytType
              ? `${item.examType} · ${item.aytType}`
              : item.examType;
            return (
              <TouchableOpacity
                style={[styles.subjectItem, isSelected && styles.subjectItemSelected]}
                onPress={() => toggleSubject(item.id)}
              >
                <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                  {isSelected && (
                    <Ionicons name="checkmark" size={12} color={Colors.white} />
                  )}
                </View>
                <Text style={styles.subjectEmoji}>{item.emoji}</Text>
                <View style={styles.subjectInfo}>
                  <Text style={styles.subjectName}>{item.name}</Text>
                  <Text style={styles.subjectExam}>{examLabel}</Text>
                </View>
                {isWeak && (
                  <View style={[styles.weakBadge, { backgroundColor: item.color + '20' }]}>
                    <Text style={[styles.weakBadgeText, { color: item.color }]}>zayıf</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      </View>
    );
  }

  // ── Render: Adım 3 ─ Saat ────────────────────────────────────────────────

  function renderStep2() {
    return (
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>Başlangıç saati?</Text>

        <View style={styles.timePicker}>
          {/* Saat */}
          <View style={styles.timeUnit}>
            <TouchableOpacity style={styles.timeArrow} onPress={() => adjustHour(1)}>
              <Ionicons name="chevron-up" size={28} color={Colors.primary} />
            </TouchableOpacity>
            <Text style={styles.timeValue}>{String(startHour).padStart(2, '0')}</Text>
            <TouchableOpacity style={styles.timeArrow} onPress={() => adjustHour(-1)}>
              <Ionicons name="chevron-down" size={28} color={Colors.primary} />
            </TouchableOpacity>
            <Text style={styles.timeLabel}>saat</Text>
          </View>

          <Text style={styles.timeSep}>:</Text>

          {/* Dakika */}
          <View style={styles.timeUnit}>
            <TouchableOpacity style={styles.timeArrow} onPress={() => adjustMinute(1)}>
              <Ionicons name="chevron-up" size={28} color={Colors.primary} />
            </TouchableOpacity>
            <Text style={styles.timeValue}>{String(startMinute).padStart(2, '0')}</Text>
            <TouchableOpacity style={styles.timeArrow} onPress={() => adjustMinute(-1)}>
              <Ionicons name="chevron-down" size={28} color={Colors.primary} />
            </TouchableOpacity>
            <Text style={styles.timeLabel}>dakika</Text>
          </View>
        </View>
      </View>
    );
  }

  // ── Render: Adım 4 ─ Mola ────────────────────────────────────────────────

  function renderStep3() {
    return (
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>Mola tercihi?</Text>
        {BREAK_OPTIONS.map((opt) => {
          const active = breakRule === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              style={[styles.breakOption, active && styles.breakOptionActive]}
              onPress={() => setBreakRule(opt.value)}
            >
              <View style={[styles.radio, active && styles.radioActive]}>
                {active && <View style={styles.radioInner} />}
              </View>
              <View style={styles.breakOptionTexts}>
                <Text style={[styles.breakLabel, active && styles.breakLabelActive]}>
                  {opt.label}
                </Text>
                <Text style={styles.breakSub}>{opt.sub}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  // ── Render: Önizleme ──────────────────────────────────────────────────────

  function renderPreview() {
    const studyCount = generatedTasks.filter((t) => !t.isBreak).length;
    const breakCount = generatedTasks.filter((t) => t.isBreak).length;

    return (
      <View style={[styles.stepContent, { flex: 1 }]}>
        <Text style={styles.stepTitle}>Programın hazır! ✨</Text>
        <Text style={styles.previewMeta}>
          {studyCount} ders bloku · {breakCount > 0 ? `${breakCount} mola` : 'molasız'} · {formatHours(hours)}
        </Text>

        <FlatList
          data={generatedTasks}
          keyExtractor={(_, i) => String(i)}
          showsVerticalScrollIndicator={false}
          style={styles.previewList}
          renderItem={({ item }) => (
            <View style={[styles.previewRow, item.isBreak && styles.previewBreakRow]}>
              {!item.isBreak && (
                <View style={[styles.previewBar, { backgroundColor: item.color }]} />
              )}
              <View style={styles.previewInfo}>
                <Text style={styles.previewTime}>{item.time}</Text>
                <Text
                  style={[
                    styles.previewSubject,
                    item.isBreak && styles.previewBreakSubject,
                  ]}
                >
                  {item.isBreak ? '☕ Mola' : item.subject}
                </Text>
              </View>
              <Text style={styles.previewDuration}>{item.duration}</Text>
            </View>
          )}
        />
      </View>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  const nextDisabled = step === 1 && selectedSubjects.length === 0;
  const nextLabel = step === 3 ? 'Oluştur ✨' : 'İleri →';
  const showBack = step > 0 || isPreview;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.headerBtn}>
          <Ionicons
            name={step === 0 && !isPreview ? 'close' : 'chevron-back'}
            size={24}
            color={Colors.primary}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isPreview ? 'Programın Hazır' : 'Akıllı Program'}
        </Text>
        <View style={styles.headerBtn} />
      </View>

      {/* Adım göstergesi */}
      {!isPreview && <StepIndicator current={step} />}

      {/* İçerik */}
      <View style={styles.body}>
        {isPreview
          ? renderPreview()
          : step === 0
          ? renderStep0()
          : step === 1
          ? renderStep1()
          : step === 2
          ? renderStep2()
          : renderStep3()}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        {isPreview ? (
          <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
            <Text style={styles.applyBtnText}>Programa Uygula</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.footerRow}>
            {showBack && (
              <TouchableOpacity style={styles.backBtn} onPress={goBack}>
                <Text style={styles.backBtnText}>← Geri</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[
                styles.nextBtn,
                !showBack && styles.nextBtnFull,
                nextDisabled && styles.nextBtnDisabled,
              ]}
              onPress={goNext}
              disabled={nextDisabled}
            >
              <Text style={styles.nextBtnText}>{nextLabel}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

// ── Stiller ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.primary,
  },

  // Step indicator
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 0,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.border,
  },
  stepDotActive: {
    backgroundColor: Colors.primary,
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: Colors.border,
    marginHorizontal: 4,
  },
  stepLineActive: {
    backgroundColor: Colors.primary,
  },

  // Body
  body: {
    flex: 1,
  },

  // Step content wrapper
  stepContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  stepTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 20,
  },

  // Step 1 — Hours
  bigDisplay: {
    alignItems: 'center',
    marginBottom: 24,
  },
  bigNumber: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.primary,
  },
  pillScroll: {
    marginBottom: 16,
  },
  pillRow: {
    gap: 8,
    paddingHorizontal: 2,
  },
  hourPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  hourPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  hourPillText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  hourPillTextActive: {
    color: Colors.white,
  },
  fineTuneRow: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  fineTuneBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  fineTuneBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  fineTuneBtnDisabled: {
    color: Colors.inactive,
  },

  // Step 2 — Subjects
  selectAllBtn: {
    alignSelf: 'flex-end',
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  selectAllBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },
  subjectList: {
    flex: 1,
  },
  subjectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: 10,
  },
  subjectItemSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  subjectEmoji: {
    fontSize: 20,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
  },
  subjectExam: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  weakBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  weakBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // Step 3 — Time
  timePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginTop: 16,
  },
  timeUnit: {
    alignItems: 'center',
    gap: 8,
  },
  timeArrow: {
    padding: 8,
  },
  timeValue: {
    fontSize: 56,
    fontWeight: '800',
    color: Colors.primary,
    minWidth: 80,
    textAlign: 'center',
  },
  timeLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  timeSep: {
    fontSize: 56,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 30,
  },

  // Step 4 — Break
  breakOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    marginBottom: 10,
  },
  breakOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: Colors.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  breakOptionTexts: {
    flex: 1,
  },
  breakLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  breakLabelActive: {
    color: Colors.primary,
  },
  breakSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },

  // Preview
  previewMeta: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: -14,
    marginBottom: 16,
  },
  previewList: {
    flex: 1,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    minHeight: 56,
  },
  previewBreakRow: {
    backgroundColor: Colors.surface,
    borderColor: Colors.surface,
  },
  previewBar: {
    width: 4,
    alignSelf: 'stretch',
  },
  previewInfo: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  previewTime: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
    marginBottom: 2,
  },
  previewSubject: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  previewBreakSubject: {
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  previewDuration: {
    fontSize: 13,
    color: Colors.textSecondary,
    paddingRight: 14,
  },

  // Footer
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 12,
  },
  backBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  backBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  nextBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  nextBtnFull: {
    flex: 1,
  },
  nextBtnDisabled: {
    backgroundColor: Colors.border,
  },
  nextBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },
  applyBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  applyBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },
});
