import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { type NumericKeyValue, numericKeypad } from '@/shared/constants/numericKeypad';
import { NumericKey } from './NumericKey';
import { styles } from './NumericKeypad.styles';

type Props = {
  onKey: (value: NumericKeyValue) => void;
  deleteLabel: string;
  decimalLabel: string;
  disabled?: boolean;
  children?: ReactNode;
};

/** 全 App 共用 Figma 数字键盘；输入校验、持久化与导航由调用方负责。 */
export function NumericKeypad({
  onKey,
  deleteLabel,
  decimalLabel,
  disabled = false,
  children,
}: Props) {
  return (
    <SafeAreaView edges={['bottom']} style={styles.panel} testID="numeric-keypad">
      <View style={styles.keys}>
        {numericKeypad.rows.map((row) => (
          <View key={row[0]} style={styles.row}>
            {row.map((value) => {
              let label: string = value;

              if (value === 'delete') {
                label = deleteLabel;
              } else if (value === '.') {
                label = decimalLabel;
              }

              return (
                <NumericKey
                  key={value}
                  value={value}
                  disabled={disabled}
                  label={label}
                  onPress={() => onKey(value)}
                />
              );
            })}
          </View>
        ))}
      </View>

      {children}
    </SafeAreaView>
  );
}
