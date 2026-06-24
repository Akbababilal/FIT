import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { useSubjectsStore } from '../store/subjectsStore';
import { useScheduleStore } from '../store/scheduleStore';
import { Colors } from '../constants/colors';

const WORK_SEC = 25 * 60;
const BREAK_SEC = 5 * 60;
const LONG_BREAK_SEC = 15 * 60;

const SIZE = 240;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type Mode = 'work' | 'break' | 'longBreak';

function pad(n: number) {
  return n.toString().padStart(2, '0');
}

function formatTime(sec: number) {
  return `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`;
}

function durationOf(mode: Mode) {
  return mode === 'work' ? WORK_SEC : mode === 'break' ? BREAK_SEC : LONG_BREAK_SEC;
}

export default function PomodoroScreen({ navigation }: any) {
  useKeepAwake();

  const subjects = useSubjectsStore((s) => s.subjects);
  const addPomodoroSession = useScheduleStore((s) => s.addPomodoroSession);

  const [selectedSubject, setSelectedSubject] = useState(subjects[0]?.name ?? 'Genel');
  const [mode, setMode] = useState<Mode>('work');
  const [timeLeft, setTimeLeft] = useState(WORK_SEC);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const progress = timeLeft / durationOf(mode);
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);
  const arcColor = mode === 'work' ? '#111111' : '#AAAAAA';

  const advance = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (mode === 'work') {
      const next = sessions + 1;
      setSessions(next);
      addPomodoroSession(selectedSubject, 25);
      const nextMode = next % 4 === 0 ? 'longBreak' : 'break';
      setMode(nextMode);
      setTimeLeft(durationOf(nextMode));
    } else {
      setMode('work');
      setTimeLeft(WORK_SEC);
    }
    setRunning(false);
  }, [mode, sessions, selectedSubject, addPomodoroSession]);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current!);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  useEffect(() => {
    if (timeLeft === 0) advance();
  }, [timeLeft]);

  const toggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setRunning((r) => !r);
  };

  const reset = () => {
    setRunning(false);
    setTimeLeft(durationOf(mode));
  };

  const skip = () => {
    setRunning(false);
    if (mode === 'work') {
      setMode('break');
      setTimeLeft(BREAK_SEC);
    } else {
      setMode('work');
      setTimeLeft(WORK_SEC);
    }
  };

  const modeLabel =
    mode === 'work' ? 'Çalışma Zamanı' :
    mode === 'break' ? 'Kısa Mola' : 'Uzun Mola';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pomodoro</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Subject Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.subjectRow}
      >
        {subjects.map((s) => (
          <TouchableOpacity
            key={s.id}
            onPress={() => {
              setSelectedSubject(s.name);
              Haptics.selectionAsync();
            }}
            style={[styles.pill, selectedSubject === s.name && styles.pillActive]}
            activeOpacity={0.7}
          >
            <Text style={[styles.pillText, selectedSubject === s.name && styles.pillTextActive]}>
              {s.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Mode label */}
      <Text style={styles.modeLabel}>{modeLabel}</Text>

      {/* SVG Timer */}
      <View style={styles.timerWrap}>
        <Svg
          width={SIZE}
          height={SIZE}
          style={styles.svg}
        >
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="#F0F0F0"
            strokeWidth={STROKE}
            fill="none"
          />
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={arcColor}
            strokeWidth={STROKE}
            fill="none"
            strokeDasharray={`${CIRCUMFERENCE}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </Svg>
        <View style={styles.timerInner}>
          <Text style={styles.timeText}>{formatTime(timeLeft)}</Text>
          <Text style={styles.subjectName}>{selectedSubject}</Text>
        </View>
      </View>

      {/* Session Dots */}
      <View style={styles.dotsRow}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={[styles.dot, i < (sessions % 4) && styles.dotFilled]}
          />
        ))}
      </View>
      <Text style={styles.sessionText}>
        {sessions} pomodoro tamamlandı
      </Text>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity onPress={reset} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="refresh" size={22} color={Colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity onPress={toggle} style={styles.playBtn} activeOpacity={0.85}>
          <Ionicons name={running ? 'pause' : 'play'} size={32} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity onPress={skip} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="play-skip-forward" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
  },
  placeholder: {
    width: 36,
  },
  subjectRow: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 8,
    flexDirection: 'row',
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: Colors.surface,
  },
  pillActive: {
    backgroundColor: Colors.primary,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
  modeLabel: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 20,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  timerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  svg: {
    transform: [{ rotate: '-90deg' }],
  },
  timerInner: {
    position: 'absolute',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 52,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: -2,
  },
  subjectName: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginTop: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E8E8E8',
  },
  dotFilled: {
    backgroundColor: Colors.primary,
  },
  sessionText: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginTop: 36,
  },
  iconBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
