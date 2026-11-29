import React, { useMemo } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { fonts, useTheme, type AppTheme } from '@/shared/theme';

type Props = { value: string; onChangeText: (v: string) => void; placeholder: string };

export function SearchField({ value, onChangeText, placeholder }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  return (
    <View style={styles.box}>
      <Feather name="search" size={18} color={t.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={t.placeholder}
        style={styles.input}
        autoCorrect={false}
      />
    </View>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    box: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      height: 54,
      paddingHorizontal: 18,
      borderRadius: 18,
      backgroundColor: t.surface,
      boxShadow: '0px 6px 16px rgba(104, 51, 124, 0.12)',
    },
    input: { flex: 1, fontFamily: fonts.sans, fontSize: 15, color: t.text },
  });
