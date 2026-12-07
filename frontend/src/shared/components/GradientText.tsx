import React from 'react';
import { Platform, Text, TextStyle, ViewStyle, StyleProp } from 'react-native';
import MaskedViewBase from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';

// Cast needed: the package's types clash with React 19 types
const MaskedView = MaskedViewBase as unknown as React.ComponentType<
  React.PropsWithChildren<{ style?: StyleProp<ViewStyle>; maskElement: React.ReactElement }>
>;
type Props = {
  children: string;
  style?: StyleProp<TextStyle>;
  colors: readonly [string, string, ...string[]];
  locations?: readonly [number, number, ...number[]];
};

// Text filled with a left-to-right gradient
export function GradientText({ children, style, colors, locations }: Props) {
  // The mask view is not supported in the browser, so use CSS gradient text there
  if (Platform.OS === 'web') {
    const stops = colors
      .map((c, i) => `${c} ${((locations ? locations[i] : i / (colors.length - 1)) * 100).toFixed(1)}%`)
      .join(', ');
    const web = {
      alignSelf: 'flex-start',
      backgroundImage: `linear-gradient(90deg, ${stops})`,
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      color: 'transparent',
    } as unknown as TextStyle;
    return <Text style={[style, web]}>{children}</Text>;
  }

  return (
    <MaskedView
      style={{ alignSelf: 'flex-start' }}
      maskElement={<Text style={style}>{children}</Text>}
    >
      <LinearGradient
        colors={colors}
        locations={locations}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
      >
        <Text style={[style, { opacity: 0 }]}>{children}</Text>
      </LinearGradient>
    </MaskedView>
  );
}