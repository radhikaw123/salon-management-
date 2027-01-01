import React, { useMemo, useRef } from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand, fonts, useTheme, type AppTheme } from '@/shared/theme';
import { PressableScale } from './PressableScale';

export type DialogState = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
};

type Props = { dialog: DialogState | null; onClose: () => void; inline?: boolean };

// Centered "are you sure?" popup. Pass null to hide it.
export function ConfirmDialog({ dialog, onClose, inline = false }: Props) {
  
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

  // keep the last text so it does not vanish while the popup fades out
  const last = useRef<DialogState | null>(null);
  
  if (dialog) last.current = dialog;
  const shown = dialog ?? last.current;

  if (inline && !dialog) return null;
  const content = (
      <View accessibilityViewIsModal style={[styles.overlay, inline && styles.inline]}>
        <Pressable accessibilityLabel="Close" style={StyleSheet.absoluteFill} onPress={onClose} />
        {shown && (
          <View style={styles.card}>
            <Text style={styles.title}>{shown.title}</Text>
            <Text style={styles.message}>{shown.message}</Text>
            <View style={styles.row}>
              {shown.cancelLabel && (
  <PressableScale
    accessibilityRole="button"
    accessibilityLabel={shown.cancelLabel}
    onPress={onClose}
    style={styles.cancel}
  >
    <Text style={styles.cancelText} numberOfLines={1}>
      {shown.cancelLabel}
    </Text>
  </PressableScale>
)}
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={shown.confirmLabel}
                onPress={shown.onConfirm}
                style={styles.confirm}
              >
                {t.mode === 'color' && (
                  <LinearGradient
                    colors={t.buttonGradient}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={StyleSheet.absoluteFill}
                  />
                )}
                <Text style={styles.confirmText} numberOfLines={1}>{shown.confirmLabel}</Text>
              </PressableScale>
            </View>
          </View>
        )}
      </View>
  );
  return inline ? content : (
    <Modal visible={!!dialog} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      {content}
    </Modal>
  );
}

const makeStyles = (t: AppTheme) => {
  const color = t.mode === 'color';
  const border = color ? brand.purple : t.outline;
  return StyleSheet.create({
    overlay: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    inline: { ...StyleSheet.absoluteFill, zIndex: 20 },
    card: {
      width: '100%',
      maxWidth: 420,
      paddingHorizontal: 24,
      paddingVertical: 34,
      borderRadius: 30,
      alignItems: 'center',
      backgroundColor: t.bg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.divider,
      boxShadow: '0px 14px 30px rgba(107, 74, 58, 0.3)',
    },
    title: { fontFamily: fonts.heading, fontSize: 26, lineHeight: 32, color: t.text, textAlign: 'center' },
    message: {
      fontFamily: fonts.sans,
      fontSize: 14,
      lineHeight: 21,
      color: color ? brand.rose : t.textMuted,
      textAlign: 'center',
      marginTop: 10,
    },
    row: { flexDirection: 'row', gap: 12, marginTop: 26, width: '100%' },
    cancel: {
      flex: 1,
      minHeight: 56,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 26,
      borderWidth: 1,
      borderColor: border,
      backgroundColor: color ? '#FDF3E7' : t.bg,
      paddingHorizontal: 8,
    },
    cancelText: { fontFamily: fonts.sansBold, fontSize: 15, color: color ? brand.purple : t.text },
    confirm: {
      flex: 1,
      minHeight: 56,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 26,
      overflow: 'hidden',
      paddingHorizontal: 8,
      backgroundColor: t.mode === 'dark' ? '#FFFFFF' : t.mode === 'light' ? '#000000' : 'transparent',
      boxShadow: '0px 8px 16px rgba(107, 74, 58, 0.3)',
    },
    confirmText: { fontFamily: fonts.sansBold, fontSize: 15, color: t.mode === 'dark' ? '#000000' : '#FFFFFF' },
  });
};
