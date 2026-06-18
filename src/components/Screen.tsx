/** Standard screen scaffold: canvas bg + safe area + TopAppBar + scroll body. */
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme/theme';
import { TopAppBar } from './TopAppBar';

export function Screen({
  title,
  showBack,
  children,
  scroll = true,
  contentStyle,
  overlay,
}: {
  title: string;
  showBack?: boolean;
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: any;
  /** Viewport-level overlay (rendered above the scroll body, e.g. a celebration). */
  overlay?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <TopAppBar title={title} showBack={showBack} />
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxxl }, contentStyle]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, { flex: 1 }, contentStyle]}>{children}</View>
      )}
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: spacing.lg },
});
