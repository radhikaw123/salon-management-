import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/shared/theme';

type ViewHandle = React.ComponentRef<typeof View>;
type Anchor = 'login' | 'signup';
export type LiquidDirection = 'ltr' | 'rtl';
type Run = (action: () => void, direction?: LiquidDirection) => void;
type Rect = { x: number; y: number; w: number; h: number };
const RunContext = createContext<Run>((action) => action());
const AnchorContext = createContext<(key: Anchor, node: ViewHandle | null) => void>(() => {});
export const useLiquid = () => useContext(RunContext);
export function useLiquidAnchor(key: Anchor) {
  const register = useContext(AnchorContext);
  return useCallback((node: ViewHandle | null) => register(key, node), [key, register]);
}

function measure(node: ViewHandle | null | undefined): Promise<Rect | null> {
  return new Promise(resolve => {
    if (!node) { resolve(null); return; }
    const timeout = setTimeout(() => resolve(null), 80);
    node.measureInWindow((x, y, w, h) => {
      clearTimeout(timeout);
      resolve(w > 0 && h > 0 ? { x, y, w, h } : null);
    });
  });
}
const frame = () => new Promise<void>(resolve => { requestAnimationFrame(() => resolve()); });

export function LiquidProvider({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const root = useRef<ViewHandle>(null);
  const anchors = useRef<Partial<Record<Anchor, ViewHandle | null>>>({});
  const busy = useRef(false);
  const progress = useRef(new Animated.Value(0)).current;
  const [flight, setFlight] = useState<{ from: Rect; to: Rect } | null>(null);
  const register = useCallback((key: Anchor, node: ViewHandle | null) => { anchors.current[key] = node; }, []);

  const run = useCallback<Run>((action, direction = 'ltr') => {
    if (busy.current) return;
    busy.current = true;
    const fromKey = direction === 'ltr' ? 'login' : 'signup';
    const toKey = direction === 'ltr' ? 'signup' : 'login';
    void (async () => {
      try {
        const [origin, source] = await Promise.all([measure(root.current), measure(anchors.current[fromKey])]);
        const relative = (r: Rect, o: Rect) => ({ ...r, x: r.x - o.x, y: r.y - o.y });
        if (origin && source) {
          progress.setValue(0);
          const from = relative(source, origin);
          setFlight({ from, to: from });
          await frame();
        }
        action();
        if (!origin || !source) return;
        let target: Rect | null = null;
        for (let attempt = 0; attempt < 10 && !target; attempt++) {
          await frame();
          target = await measure(anchors.current[toKey]);
        }
        if (!target) return;
        setFlight({ from: relative(source, origin), to: relative(target, origin) });
        await frame();
        await new Promise<void>(resolve => {
          Animated.timing(progress, { toValue: 1, duration: 420, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start(() => resolve());
        });
      } finally {
        setFlight(null);
        busy.current = false;
      }
    })();
  }, [progress]);

  const tween = (from: number, mid: number, to: number) => progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [from, mid, to] });
  const a = flight?.from;
  const b = flight?.to;
  const midW = a && b ? Math.min(a.w, b.w) * 0.52 : 0;
  const midH = a && b ? Math.min(a.h, b.h) * 0.48 : 0;
  return (
    <RunContext.Provider value={run}>
      <AnchorContext.Provider value={register}>
        <View ref={root} collapsable={false} style={styles.root}>
          {children}
          {a && b && <View pointerEvents="none" style={styles.overlay}>
            <Animated.View style={[styles.ribbon, {
              left: tween(a.x, (a.x + a.w / 2 + b.x + b.w / 2 - midW) / 2, b.x),
              top: tween(a.y, (a.y + a.h / 2 + b.y + b.h / 2 - midH) / 2 - 24, b.y),
              width: tween(a.w, midW, b.w), height: tween(a.h, midH, b.h),
              opacity: progress.interpolate({ inputRange: [0, 0.78, 1], outputRange: [1, 1, 0] }),
            }]}>
              <LinearGradient colors={theme.buttonGradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
            </Animated.View>
          </View>}
        </View>
      </AnchorContext.Provider>
    </RunContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 100, overflow: 'hidden' },
  ribbon: { position: 'absolute', borderRadius: 999, overflow: 'hidden' },
});
