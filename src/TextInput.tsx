// Polje za tekst za celu aplikaciju: propušta samo ono što se vidi i ima granicu dužine. Lozinka se ne dira, jer bi inače bila druga.
import type { ComponentRef, Ref } from 'react';
import { TextInput as Base, type TextInputProps } from 'react-native';
import { cleanText } from './unos';

export function TextInput({ onChangeText, multiline, secureTextEntry, ref, ...rest }: TextInputProps & { ref?: Ref<ComponentRef<typeof Base>> }) {
  return <Base ref={ref} maxLength={multiline ? 6000 : 300} {...rest} multiline={multiline} secureTextEntry={secureTextEntry} onChangeText={onChangeText && (t => onChangeText(secureTextEntry ? t : cleanText(t, multiline)))} />;
}
