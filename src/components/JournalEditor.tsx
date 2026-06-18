/**
 * Journal entry editor (§ Prompt PART 3) — type, save, and edit private journal
 * entries. Entries are stored ON-DEVICE only (never synced). A bottom sheet with
 * a multiline input; used for both new entries and editing existing ones.
 */
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii, spacing, type } from '../theme/theme';

export function JournalEditor({
  visible,
  initialText = '',
  editing = false,
  onSave,
  onClose,
}: {
  visible: boolean;
  initialText?: string;
  editing?: boolean;
  onSave: (text: string) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState(initialText);

  // Reset the field whenever the sheet opens for a (possibly different) entry.
  useEffect(() => {
    if (visible) setText(initialText);
  }, [visible, initialText]);

  const canSave = text.trim().length > 0;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
          <View style={styles.grabber} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={type.h2}>{editing ? 'Edit entry' : 'New journal entry'}</Text>
            <Text style={[type.small, { color: colors.emerald }]}>On-device 🔒</Text>
          </View>
          <Text style={[type.small, { marginTop: 4 }]}>Private to you. Stored only on this device.</Text>

          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="What's on your mind? How did today feel?"
            placeholderTextColor={colors.inkFaint}
            multiline
            autoFocus
            textAlignVertical="top"
          />

          <Pressable
            onPress={() => canSave && onSave(text.trim())}
            disabled={!canSave}
            style={({ pressed }) => [styles.cta, { opacity: canSave ? (pressed ? 0.9 : 1) : 0.45 }]}
          >
            <Text style={styles.ctaText}>{editing ? 'Save changes' : 'Save entry'}</Text>
          </Pressable>
          <Pressable onPress={onClose} style={styles.dismiss}>
            <Text style={[type.h3, { color: colors.inkMuted }]}>Cancel</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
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
  input: {
    marginTop: spacing.lg,
    minHeight: 140,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.tile,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    fontFamily: type.body.fontFamily,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  cta: {
    marginTop: spacing.lg,
    minHeight: 52,
    borderRadius: radii.button,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontFamily: type.h3.fontFamily, fontSize: 16, color: colors.onAccent },
  dismiss: { alignItems: 'center', paddingVertical: spacing.md, marginTop: spacing.xs },
});
