import { Pressable, Text, View } from 'react-native';
import { DELIVERY_OPTIONS, type DeliveryOption } from './delivery-option';

/**
 * Interstate hub vs doorstep selector. Shows each option's promise only;
 * prices come from the backend quote response, so none are shown here.
 */
export function DeliveryOptionSelector({
  value,
  onChange,
  hubOnly,
}: {
  value: DeliveryOption;
  onChange: (value: DeliveryOption) => void;
  /** BAS forced hub collection for this parcel (over 50kg). */
  hubOnly?: boolean;
}) {
  return (
    <View className="gap-2">
      <Text className="text-lg font-semibold text-foreground-light dark:text-foreground-dark">
        How should the recipient get it?
      </Text>
      <View className="gap-2">
        {DELIVERY_OPTIONS.map((option) => {
          const selected = option.value === value;
          const disabled = hubOnly && option.value === 'last_mile';
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={`${option.label}. ${option.promise}`}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              key={option.value}
              onPress={() => onChange(option.value)}
              className={`rounded-xl border px-4 py-3 ${selected ? 'border-primary-light bg-primary-light' : 'border-border-light bg-surface-light dark:border-border-dark dark:bg-surface-dark'} ${disabled ? 'opacity-50' : ''}`}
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
                {disabled
                  ? 'Not available for parcels over 50 kg; hub collection only.'
                  : option.promise}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
