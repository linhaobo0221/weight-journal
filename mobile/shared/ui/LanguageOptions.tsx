import { type StyleProp, View, type ViewStyle } from 'react-native';
import {
  type AppLanguage,
  type LanguagePreference,
  languagePreferences,
} from '@/shared/i18n/language';
import { RadioOption } from '@/shared/ui/RadioOption';
import { styles } from './LanguageOptions.styles';

type Props = Readonly<{
  language: AppLanguage;
  selectedLanguage: LanguagePreference;
  labels: Readonly<{ system: string; chinese: string; japanese: string; english: string }>;
  accessibilityLabel: string;
  disabled?: boolean;
  busy?: boolean;
  onSelect: (preference: LanguagePreference) => void;
  testIDPrefix: string;
  style?: StyleProp<ViewStyle>;
}>;

/** 两处语言选择共用顺序、字体和单选反馈，保存由各自消费者决定。 */
export function LanguageOptions({
  language,
  selectedLanguage,
  labels,
  accessibilityLabel,
  disabled = false,
  busy = false,
  onSelect,
  testIDPrefix,
  style,
}: Props) {
  const optionLabels = {
    system: labels.system,
    'zh-CN': labels.chinese,
    ja: labels.japanese,
    en: labels.english,
  };

  const labelLanguages: Readonly<Record<LanguagePreference, AppLanguage>> = {
    system: language,
    'zh-CN': language === 'en' ? 'en' : 'zh-CN',
    ja: language === 'en' ? 'en' : 'ja',
    en: 'en',
  };

  return (
    <View
      style={[styles.options, style]}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
    >
      {languagePreferences.map((preference) => (
        <RadioOption
          key={preference}
          label={optionLabels[preference]}
          textLanguage={labelLanguages[preference]}
          language={language}
          selected={selectedLanguage === preference}
          disabled={disabled}
          busy={busy}
          onPress={() => onSelect(preference)}
          testID={`${testIDPrefix}-${preference}`}
        />
      ))}
    </View>
  );
}
