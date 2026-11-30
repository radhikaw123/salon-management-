import React, { useMemo, useRef } from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { fonts, useTheme, type AppTheme } from '@/shared/theme';
import { GradientButton } from './GradientButton';
import { PressableScale } from './PressableScale';

export type DialogState = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
};

type Props = { dialog: DialogState | null; onClose: () => void };

// Centered "are you sure?" popup. Pass null to hide it.
export function ConfirmDialog({ dialog, onClose }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);

  // keep the last text so it does not vanish while the popup fades out
  const last = useRef<DialogState | null>(null);
  if (dialog) last.current = dialog;
  const shown = dialog ?? last.current;

  return (
    <Modal
      visible={!!dialog}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable accessibilityLabel="Close" style={StyleSheet.absoluteFill} onPress={onClose} />
        {shown && (
          <View style={styles.card}>
            <Text style={styles.title}>{shown.title}</Text>
            <Text style={styles.message}>{shown.message}</Text>
            <View style={styles.row}>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={shown.cancelLabel}
                onPress={onClose}
                style={styles.cancel}
              >
                <Text style={styles.cancelText}>{shown.cancelLabel}</Text>
              </PressableScale>
              <GradientButton
                compact
                title={shown.confirmLabel}
                onPress={shown.onConfirm}
                style={styles.confirm}
              />
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      backgroundColor: 'rgba(43, 10, 59, 0.55)',
    },
    card: {
      width: '100%',
      maxWidth: 360,
      padding: 22,
      borderRadius: 24,
      backgroundColor: t.surface,
      boxShadow: '0px 16px 36px rgba(43, 10, 59, 0.4)',
    },
    title: { fontFamily: fonts.heading, fontSize: 24, color: t.text },
    message: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: t.textMuted, marginTop: 8 },
    row: { flexDirection: 'row', gap: 12, marginTop: 22 },
    cancel: {
      flex: 1,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: t.outline,
    },
    cancelText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
    confirm: { flex: 1 },
  });
