import { Pressable, Text, View } from 'react-native';
import {
  INTERSTATE_SERVICE_TYPES,
  type InterstateServiceType,
} from './interstate-service-type';

/**
 * Interstate service-type selector. Shows each type's delivery promise only;
 * prices come from the backend quote response, so none are shown here.
 */
export function InterstateServiceTypeSelector({
  value,
  onChange,
}: {
  value: InterstateServiceType;
  onChange: (value: InterstateServiceType) => void;
}) {
  return (
    <View className="gap-2">
      <Text className="text-lg font-semibold text-foreground-light dark:text-foreground-dark">
        Interstate Service Type
      </Text>
      <View className="gap-2">
        {INTERSTATE_SERVICE_TYPES.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={`${option.label}. ${option.promise}`}
              accessibilityState={{ selected }}
              key={option.value}
              onPress={() => onChange(option.value)}
              className={`rounded-xl border px-4 py-3 ${selected ? 'border-primary-light bg-primary-light' : 'border-border-light bg-surface-light dark:border-border-dark dark:bg-surface-dark'}`}
            >
              <Text
                className={`font-semibold ${selected ? 'text-white' : 'text-foreground-light dark:text-foreground-dark'}`}
              >
                {option.label}
              </Text>
              <Text
                className={
                  selected
                    ? 'text-white'
                    : 'text-muted-light dark:text-muted-dark'
                }
              >
                {option.promise}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
