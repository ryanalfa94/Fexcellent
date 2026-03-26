import React, { useRef, useState } from 'react';
import {
  View, Text, TextInput, ScrollView,
  TouchableOpacity, Animated, Pressable, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../src/core/ui/layout/Screen';
import { useTheme } from '../../src/core/hooks/useTheme';
import { Button } from '../../src/core/ui/components/Button';
import { useSettingsStore } from '../../src/core/store';
import { UserRepository } from '../../src/core/database/repositories/UserRepository';
import { ms } from '../../src/core/utils/responsive';

const userRepo = new UserRepository();

const ANIMAL_AVATARS = [
  '🐼', '🦁', '🐯', '🦊', '🐨', '🐸',
  '🦄', '🐺', '🦝', '🐧', '🐻', '🦅',
  '🐮', '🐱', '🐶', '🦖', '🦋', '🦥',
];

function AvatarOption({
  emoji, selected, onPress, colors,
}: {
  emoji: string; selected: boolean; onPress: () => void; colors: any;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.75, useNativeDriver: true, speed: 40, bounciness: 0 }),
      Animated.spring(scale, { toValue: 1.2, useNativeDriver: true, speed: 12, bounciness: 18 }),
      Animated.spring(scale, { toValue: 1.0, useNativeDriver: true, speed: 20, bounciness: 8 }),
    ]).start();
    onPress();
  };

  return (
    <Pressable onPress={handlePress}>
      <Animated.View style={{
        transform: [{ scale }],
        width: ms(60), height: ms(60),
        borderRadius: ms(18),
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: selected ? colors.primary + '25' : colors.surface,
        borderWidth: selected ? 2.5 : 1.5,
        borderColor: selected ? colors.primary : colors.border,
      }}>
        <Text style={{ fontSize: 32 }}>{emoji}</Text>
      </Animated.View>
    </Pressable>
  );
}

export default function ProfileSetupScreen() {
  const { colors, typography, spacing, borderRadius } = useTheme();
  const router = useRouter();
  const weightUnit = useSettingsStore((s) => s.weightUnit);

  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('🐼');
  const [bodyweight, setBodyweight] = useState('');

  const handleContinue = () => {
    const bw = parseFloat(bodyweight);
    userRepo.update({
      displayName: name.trim() || undefined,
      avatarUri: avatar,
      bodyweight: isNaN(bw) ? undefined : bw,
    });
    router.push('/onboarding/goals');
  };

  return (
    <Screen style={{ backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: spacing[6], paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Step 2 of 5 */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: spacing[6] }}>
            {[1,2,3,4,5].map((s) => (
              <View key={s} style={{ width: s === 2 ? 20 : 8, height: 8, borderRadius: 4, backgroundColor: s <= 2 ? colors.primary : colors.border }} />
            ))}
          </View>
          <Text style={[typography.displaySmall, { color: colors.textPrimary, marginBottom: spacing[2] }]}>
            Tell us about you
          </Text>
          <Text style={[typography.bodyMedium, { color: colors.textSecondary, marginBottom: spacing[8] }]}>
            All of this can be changed anytime in your profile.
          </Text>

          {/* Name */}
          <Text style={[typography.labelMedium, { color: colors.textTertiary, letterSpacing: 0.5, marginBottom: spacing[3] }]}>
            YOUR NAME
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Alex"
            placeholderTextColor={colors.textTertiary}
            autoCapitalize="words"
            returnKeyType="done"
            style={[typography.bodyMedium, {
              color: colors.textPrimary,
              backgroundColor: colors.surface,
              borderRadius: borderRadius.lg,
              borderWidth: 1.5,
              borderColor: name.length > 0 ? colors.primary : colors.border,
              paddingHorizontal: spacing[4],
              paddingVertical: spacing[4],
              minHeight: 52,
              marginBottom: spacing[8],
            }]}
          />

          {/* Avatar */}
          <Text style={[typography.labelMedium, { color: colors.textTertiary, letterSpacing: 0.5, marginBottom: spacing[2] }]}>
            PICK YOUR AVATAR
          </Text>
          <Text style={[typography.caption, { color: colors.textTertiary, marginBottom: spacing[4] }]}>
            This will show on your profile
          </Text>

          {/* Selected preview */}
          <View style={{ alignItems: 'center', marginBottom: spacing[5] }}>
            <View style={{
              width: ms(80), height: ms(80), borderRadius: ms(40),
              backgroundColor: colors.primary + '20',
              borderWidth: 3, borderColor: colors.primary,
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Text style={{ fontSize: 44 }}>{avatar}</Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], marginBottom: spacing[8] }}>
            {ANIMAL_AVATARS.map((emoji) => (
              <AvatarOption
                key={emoji}
                emoji={emoji}
                selected={avatar === emoji}
                onPress={() => setAvatar(emoji)}
                colors={colors}
              />
            ))}
          </View>

          {/* Bodyweight */}
          <Text style={[typography.labelMedium, { color: colors.textTertiary, letterSpacing: 0.5, marginBottom: spacing[3] }]}>
            BODYWEIGHT <Text style={{ color: colors.textTertiary, fontWeight: '400' }}>(optional)</Text>
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <TextInput
              value={bodyweight}
              onChangeText={setBodyweight}
              placeholder="0"
              placeholderTextColor={colors.textTertiary}
              keyboardType="decimal-pad"
              returnKeyType="done"
              style={[typography.bodyMedium, {
                flex: 1,
                color: colors.textPrimary,
                backgroundColor: colors.surface,
                borderRadius: borderRadius.lg,
                borderWidth: 1.5,
                borderColor: bodyweight.length > 0 ? colors.primary : colors.border,
                paddingHorizontal: spacing[4],
                paddingVertical: spacing[4],
                minHeight: 52,
              }]}
            />
            <View style={{
              paddingHorizontal: spacing[4],
              paddingVertical: spacing[4],
              borderRadius: borderRadius.lg,
              backgroundColor: colors.surface,
              borderWidth: 1.5,
              borderColor: colors.border,
              minHeight: 52,
              justifyContent: 'center',
            }}>
              <Text style={[typography.bodyMedium, { color: colors.textSecondary, fontWeight: '600' }]}>
                {weightUnit}
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Fixed footer */}
      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: spacing[6],
        backgroundColor: colors.background,
        borderTopWidth: 1,
        borderTopColor: colors.border,
      }}>
        <Button
          label="Continue"
          onPress={handleContinue}
          variant="primary"
          fullWidth
          size="lg"
        />
      </View>
    </Screen>
  );
}
