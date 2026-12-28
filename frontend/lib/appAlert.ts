import { Alert, Platform } from 'react-native';

type AlertButtons = Parameters<typeof Alert.alert>[2];

export function showAppAlert(
  title: string,
  message?: string,
  buttons?: AlertButtons
) {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }

  const content = message ? `${title}\n\n${message}` : title;
  if (!buttons || buttons.length === 0 || (buttons.length === 1 && !buttons[0].onPress)) {
    window.alert(content);
    return;
  }

  const hasCancelButton = buttons.some(button => button.style === 'cancel');
  const messageWithOptions = buttons.length === 2 && !hasCancelButton
    ? `${content}\n\nOK: ${buttons[0].text} · Cancel: ${buttons[1].text}`
    : content;
  const accepted = window.confirm(messageWithOptions);

  if (buttons.length === 1) {
    if (accepted) buttons[0].onPress?.();
    return;
  }

  const selectedButton = buttons.length === 2 && !hasCancelButton
    ? buttons[accepted ? 0 : 1]
    : accepted
      ? buttons.find(button => button.style !== 'cancel')
      : buttons.find(button => button.style === 'cancel');
  selectedButton?.onPress?.();
}
