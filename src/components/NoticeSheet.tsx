/**
 * NoticeSheet (§ Prompt PART 4) — a calm, cross-platform info sheet.
 *
 * Used for honest "coming soon" / informational responses so a tap is never
 * dormant. Unlike `Alert.alert` (a no-op on react-native-web), this renders the
 * same on web and native. It is purely informational — it never fakes a backend
 * result or implies something happened that didn't.
 *
 * `useNotice()` gives a screen a `show()` function plus a ready-to-mount `node`.
 */
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii, spacing, type } from '../theme/theme';

export interface NoticeContent {
  emoji?: string;
  title: string;
  body: string;
  /** Optional footnote, e.g. a privacy reassurance. */
  note?: string;
  ctaLabel?: string;
}

export function NoticeSheet({
  visible,
  content,
  onClose,
}: {
  visible: boolean;
  content: NoticeContent | null;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  if (!content) return null;
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.grabber} />
        {content.emoji ? <Text style={{ fontSize: 26, marginBottom: spacing.sm }}>{content.emoji}</Text> : null}
        <Text style={type.h2}>{content.title}</Text>
        <Text style={[type.bodyMuted, { marginTop: 6 }]}>{content.body}</Text>
        {content.note ? (
          <Text style={[type.small, { color: colors.emerald, marginTop: spacing.md }]}>{content.note}</Text>
        ) : null}
        <Pressable onPress={onClose} style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}>
          <Text style={styles.ctaText}>{content.ctaLabel ?? 'Got it'}</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

/** Convenience: holds the sheet state and returns a ready-to-render node. */
export function useNotice() {
  const [content, setContent] = useState<NoticeContent | null>(null);
  const show = (c: NoticeContent) => setContent(c);
  const node = <NoticeSheet visible={!!content} content={content} onClose={() => setContent(null)} />;
  return { show, node };
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.scrim },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: spacing.lg },
  cta: {
    marginTop: spacing.xl,
    minHeight: 52,
    borderRadius: radii.button,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontFamily: type.h3.fontFamily, fontSize: 16, color: colors.onAccent },
});
