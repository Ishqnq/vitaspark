/**
 * The signature just-in-time cloud-answers consent sheet (§6, §12).
 * Shown BEFORE any cloud call. Off / Ask each time / Always allow.
 * Privacy-first framing: on-device is the default posture; cloud is opt-in.
 */
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii, spacing, type } from '../theme/theme';
import { CloudAnswersMode } from '../state/AppStateContext';

const OPTIONS_BY_SUBJECT: Record<'answers' | 'reports', { key: CloudAnswersMode; title: string; desc: string }[]> = {
  answers: [
    { key: 'off', title: 'Off', desc: 'Stay fully on-device. Some questions may go unanswered.' },
    { key: 'ask', title: 'Ask each time', desc: 'We’ll check with you before every cloud answer.' },
    { key: 'always', title: 'Always allow', desc: 'Send questions to the cloud when needed, no prompt.' },
  ],
  reports: [
    { key: 'off', title: 'Off', desc: 'No cloud reports. In-depth reports stay unavailable.' },
    { key: 'ask', title: 'Ask each time', desc: 'Confirm the derived metrics before every report.' },
    { key: 'always', title: 'Always allow', desc: 'Generate reports without asking each time.' },
  ],
};

export function ConsentSheet({
  visible,
  current,
  onChoose,
  onClose,
  mode = 'just-in-time',
  subject = 'answers',
}: {
  visible: boolean;
  current: CloudAnswersMode;
  onChoose: (mode: CloudAnswersMode) => void;
  onClose: () => void;
  /** 'just-in-time' shows the "this answer needs the cloud" framing. */
  mode?: 'just-in-time' | 'settings';
  /** Which cloud feature this controls — drives copy. */
  subject?: 'answers' | 'reports';
}) {
  const insets = useSafeAreaInsets();
  const OPTIONS = OPTIONS_BY_SUBJECT[subject];
  const title = subject === 'reports' ? 'Cloud reports' : 'Cloud answers';
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.grabber} />
        <Text style={styles.cloud}>☁️ → 🔒</Text>
        <Text style={type.h2}>
          {mode === 'just-in-time' ? 'This answer needs the cloud' : title}
        </Text>
        <Text style={[type.bodyMuted, { marginTop: 6, marginBottom: spacing.lg }]}>
          {mode === 'just-in-time'
            ? 'Your data stays on your device by default. To answer this, a question (not your raw data) would be sent to the cloud. How should we handle cloud answers?'
            : subject === 'reports'
            ? 'Choose how VitaSpark handles the cloud AI that writes your in-depth reports.'
            : 'Choose how VitaSpark handles questions that can’t be answered fully on-device.'}
        </Text>

        {OPTIONS.map((opt) => {
          const active = current === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => onChoose(opt.key)}
              style={({ pressed }) => [
                styles.option,
                active && { borderColor: colors.primary, backgroundColor: colors.primarySoft },
                pressed && { transform: [{ scale: 0.99 }] },
              ]}
            >
              <View style={[styles.radio, active && { borderColor: colors.primary }]}>
                {active ? <View style={styles.radioDot} /> : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.h3}>{opt.title}</Text>
                <Text style={[type.small, { marginTop: 2 }]}>{opt.desc}</Text>
              </View>
            </Pressable>
          );
        })}

        <Pressable onPress={onClose} style={styles.dismiss}>
          <Text style={[type.h3, { color: colors.inkMuted }]}>Not now</Text>
        </Pressable>
      </View>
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
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.lg,
  },
  cloud: { fontSize: 22, marginBottom: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.tile,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.primary },
  dismiss: { alignItems: 'center', paddingVertical: spacing.md, marginTop: spacing.xs },
});
