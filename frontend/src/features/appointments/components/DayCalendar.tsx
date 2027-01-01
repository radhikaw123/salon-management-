import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { fonts, useTheme, type AppTheme } from '@/shared/theme';
import type { Appointment } from '../mock';

type Props = { appointments: Appointment[] };

const HOUR_H = 56;
const MIN_LANE_W = 136;
const LABEL_W = 52;

const hourLabel = (h: number) => `${h % 12 || 12} ${h % 24 >= 12 ? 'PM' : 'AM'}`;

// Timeline of one day. Overlapping appointments sit side by side.
export function DayCalendar({ appointments }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const [width, setWidth] = useState(0);

  const layout = useMemo(() => {
    if (appointments.length === 0) return null;
    const sorted = [...appointments].sort((a, b) => a.startMin - b.startMin || b.durationMin - a.durationMin);
    const laneEnds: number[] = [];
    const placed = sorted.map((a) => {
      let lane = laneEnds.findIndex((end) => end <= a.startMin);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(0);
      }
      laneEnds[lane] = a.startMin + a.durationMin;
      return { a, lane };
    });
    const startHour = Math.floor(Math.min(...sorted.map((a) => a.startMin)) / 60);
    const endHour = Math.ceil(Math.max(...sorted.map((a) => a.startMin + a.durationMin)) / 60) + 1;
    return { placed, lanes: Math.max(laneEnds.length, 1), startHour, endHour };
  }, [appointments]);

  if (!layout) {
    return (
      <View style={styles.card}>
        <Text style={styles.empty}>No appointments for this day</Text>
      </View>
    );
  }

  const { placed, lanes, startHour, endHour } = layout;
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
  const laneW = Math.max((width - LABEL_W) / lanes, MIN_LANE_W);

  return (
    <View style={styles.card} onLayout={(e) => setWidth(e.nativeEvent.layout.width - 24)}>
      <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={laneW * lanes + LABEL_W > width}>
      <View style={{ width: LABEL_W + lanes * laneW, height: hours.length * HOUR_H, marginTop: 8 }}>
        {hours.map((h, i) => (
          <View key={h} style={[styles.hour, { top: i * HOUR_H }]}>
            <Text style={styles.hourText}>{hourLabel(h)}</Text>
            <View style={styles.line} />
          </View>
        ))}

        {width > 0 &&
          placed.map(({ a, lane }) => (
            <View
              key={a.id}
              accessible
              accessibilityLabel={`${a.customer}, ${a.service}, ${a.staff}`}
              style={[
                styles.block,
                a.status === 'cancelled' && styles.dim,
                {
                  left: LABEL_W + lane * laneW,
                  width: laneW - 4,
                  top: ((a.startMin - startHour * 60) / 60) * HOUR_H + 1,
                  height: Math.max((a.durationMin / 60) * HOUR_H - 2, 1),
                },
              ]}
            >
              <Text style={styles.name} numberOfLines={1}>{a.customer}</Text>
              {a.durationMin >= 30 && <Text style={styles.sub} numberOfLines={1}>{a.service} · {a.staff.split(' ')[0]}</Text>}
            </View>
          ))}
      </View>
      </ScrollView>
    </View>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    card: {
      padding: 12,
      borderRadius: 22,
      backgroundColor: t.surface,
      boxShadow: '0px 8px 20px rgba(104, 51, 124, 0.14)',
    },
    empty: { fontFamily: fonts.sans, fontSize: 14, color: t.textMuted, textAlign: 'center', padding: 24 },
    hour: { position: 'absolute', left: 0, right: 0, height: HOUR_H },
    hourText: { position: 'absolute', left: 0, top: -7, width: LABEL_W - 8, fontFamily: fonts.sans, fontSize: 11, color: t.textMuted },
    line: { position: 'absolute', left: LABEL_W, right: 0, top: 0, height: StyleSheet.hairlineWidth, backgroundColor: t.divider },
    block: {
      position: 'absolute',
      paddingHorizontal: 6,
      justifyContent: 'center',
      borderRadius: 8,
      overflow: 'hidden',
      backgroundColor: t.accentSoft,
      borderLeftWidth: 3,
      borderLeftColor: t.accent,
    },
    dim: { opacity: 0.5 },
    name: { fontFamily: fonts.sansBold, fontSize: 11, lineHeight: 13, color: t.text },
    sub: { fontFamily: fonts.sans, fontSize: 10, lineHeight: 12, color: t.textMuted },
  });
