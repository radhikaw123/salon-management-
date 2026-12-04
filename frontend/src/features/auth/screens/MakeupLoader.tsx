import React from 'react';
import { Image, Modal, StatusBar, StyleSheet, Text, View } from 'react-native';

// Adjust the path and filename to match your GIF.
const LOADER_GIF = require('../../../../assets/loader/loader.gif');

type Props = { visible?: boolean; label?: string; inline?: boolean };

export default function MakeupLoader({ visible = true, label = 'Loading...', inline = false }: Props) {
  if (!visible) return null;
  if (inline) return <Scene label={label} />;
  return (
    <Modal visible animationType="none" presentationStyle="fullScreen" onRequestClose={() => {}}>
      <Scene label={label} />
    </Modal>
  );
}

function Scene({ label }: { label: string }) {
  return (
    <View style={styles.screen} accessibilityViewIsModal>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content} accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityState={{ busy: true }}>
        <Image source={LOADER_GIF} resizeMode="contain" fadeDuration={0} style={styles.stage} />
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', paddingHorizontal: 24 },
  stage: { width: 240, height: 396 },
  label: { marginTop: 12, fontSize: 12, letterSpacing: 2, color: '#64748b', textTransform: 'uppercase', textAlign: 'center' },
});