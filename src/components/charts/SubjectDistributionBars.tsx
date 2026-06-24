import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import HorizontalBar from './HorizontalBar';
import { formatMinutes } from '../../utils/statsCalculator';

type SubjectStat = {
  subjectId: string;
  subjectName: string;
  minutes: number;
  color: string;
  percent: number;
};

type Props = {
  data: SubjectStat[];
};

const SubjectDistributionBars = memo(function SubjectDistributionBars({ data }: Props) {
  if (data.length === 0) {
    return (
      <Text style={styles.empty}>Henüz çalışma verisi yok</Text>
    );
  }

  return (
    <View>
      {data.slice(0, 8).map((item) => (
        <HorizontalBar
          key={item.subjectId}
          label={item.subjectName}
          percent={item.percent}
          value={formatMinutes(item.minutes)}
          barColor={item.color}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  empty: {
    fontSize: 13,
    color: '#AAAAAA',
    textAlign: 'center',
    paddingVertical: 16,
  },
});

export default SubjectDistributionBars;
