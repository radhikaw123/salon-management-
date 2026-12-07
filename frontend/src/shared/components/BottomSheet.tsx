import React, { useMemo } from 'react';
import { Modal, View, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, useTheme, type AppTheme } from '@/shared/theme';

type Props = { visible: boolean; onClose: () => void; children: React.ReactNode };

// Popup that slides up from the bottom. Tap outside to close.
export function BottomSheet({ visible, onClose, children }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel="Close"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />
          {children}
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (t: AppTheme) => StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end',backgroundColor: t.mode === 'dark' ? 'rgba(0, 0, 0, 0.6)' : 'rgba(107, 74, 58, 0.3)' },
  sheet: {
    maxHeight: '90%',
    backgroundColor: t.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: t.divider,
    marginBottom: 14,
  },
});
