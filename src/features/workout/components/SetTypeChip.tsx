import React from 'react';
import { Alert, TouchableOpacity, Text, ViewStyle } from 'react-native';
import { useTheme } from '../../../core/hooks/useTheme';
import { SetType } from '../types/workout.types';

interface TypeConfig {
  label: string;
  color: string;
  fullLabel: string;
  description: string;
}

const TYPE_CONFIG: Record<SetType, TypeConfig> = {
  working: { label: 'W',  color: '#F97316', fullLabel: 'Working Set',  description: 'Your main work sets — counts toward volume'       },
  warmup:  { label: 'WU', color: '#FACC15', fullLabel: 'Warm-up Set',  description: "Light sets to prep the muscle — won't count toward volume" },
  drop:    { label: 'DS', color: '#38BDF8', fullLabel: 'Drop Set',     description: 'Drop the weight and continue without resting'     },
  failure: { label: 'F',  color: '#F43F5E', fullLabel: 'To Failure',   description: 'Go until you can\'t do another rep'               },
};

const CYCLE_ORDER: SetType[] = ['working', 'warmup', 'drop', 'failure'];

export function nextSetType(current: SetType): SetType {
  const idx = CYCLE_ORDER.indexOf(current);
  return CYCLE_ORDER[(idx + 1) % CYCLE_ORDER.length];
}

interface SetTypeChipProps {
  type: SetType;
  onPress?: () => void;
  onSelectType?: (type: SetType) => void;
  style?: ViewStyle;
}

export function SetTypeChip({ type, onPress, onSelectType, style }: SetTypeChipProps) {
  const { borderRadius } = useTheme();
  const config = TYPE_CONFIG[type];

  const handleLongPress = () => {
    if (!onSelectType) return;
    Alert.alert(
      'Set Type',
      'Choose how this set should be logged:',
      [
        ...CYCLE_ORDER.map((t) => ({
          text: `${TYPE_CONFIG[t].fullLabel}${t === type ? ' ✓' : ''}`,
          onPress: () => onSelectType(t),
        })),
        { text: 'Cancel', style: 'cancel' as const },
      ]
    );
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={handleLongPress}
      disabled={!onPress && !onSelectType}
      style={[
        {
          width: 34,
          height: 28,
          borderRadius: borderRadius.sm,
          backgroundColor: config.color + '22',
          borderWidth: 1,
          borderColor: config.color + '55',
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
      hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
    >
      <Text style={{ color: config.color, fontSize: 9, fontWeight: '800', letterSpacing: 0.2 }}>{config.label}</Text>
    </TouchableOpacity>
  );
}
