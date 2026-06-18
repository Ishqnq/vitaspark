/**
 * Cross-platform confirmation dialog.
 *
 * `Alert.alert` from react-native is a NO-OP on react-native-web — the dialog
 * never renders, so any action gated behind its confirm button silently does
 * nothing on web. That's why turning a realm OFF in Settings (which requires
 * confirming a destructive "Remove") appeared broken on web while turning one ON
 * (no confirm) worked. This routes to the browser's `window.confirm` on web and
 * to `Alert.alert` on native, so confirm flows behave the same everywhere.
 */
import { Alert, Platform } from 'react-native';

export function confirmAction({
  title,
  message,
  confirmLabel = 'OK',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
}) {
  if (Platform.OS === 'web') {
    const ok = window.confirm(message ? `${title}\n\n${message}` : title);
    if (ok) onConfirm();
    else onCancel?.();
    return;
  }
  Alert.alert(title, message, [
    { text: cancelLabel, style: 'cancel', onPress: onCancel },
    { text: confirmLabel, style: destructive ? 'destructive' : 'default', onPress: onConfirm },
  ]);
}
