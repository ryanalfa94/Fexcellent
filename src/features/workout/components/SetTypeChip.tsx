import React from 'react';
import { TouchableOpacity, Text, ViewStyle } from 'react-native';
import { useTheme } from '../../../core/hooks/useTheme';
import { SetType } from '../types/workout.types';

const TYPE_CONFIG: Record<SetType, { label: string; color: string; fullLabel: string }> = {
  working: { label: 'W',  color: '#39E87A', fullLabel: 'Working'  },
  warmup:  { label: 'WU', color: '#F39C12', fullLabel: 'Warm-up'  },
  drop:    { label: 'D',  color: '#3498DB', fullLabel: 'Drop'     },
  failure: { label: 'F',  color: '#E74C3C', fullLabel: 'Failure'  },
};

const CYCLE_ORDER: SetType[] = ['working', 'warmup', 'drop', 'failure'];

export function nextSetType(current: SetType): SetType {
  const idx = CYCLE_ORDER.indexOf(current);
  return CYCLE_ORDER[(idx + 1) % CYCLE_ORDER.length];
}

interface SetTypeChipProps {
  type: SetType;
  onPress?: () => void;
  style?: ViewStyle;
}

export function SetTypeChip({ type, onPress, style }: SetTypeChipProps) {
  const { borderRadius } = useTheme();
  const config = TYPE_CONFIG[type];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      style={[
        {
          width: 28,
          height: 28,
          borderRadius: borderRadius.sm,
          backgroundColor: config.color + '22',
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
      hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
    >
      <Text style={{ color: config.color, fontSize: 10, fontWeight: '700' }}>{config.label}</Text>
    </TouchableOpacity>
  );
}
