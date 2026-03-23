import React from 'react';
import { Modal, View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Button } from './Button';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  destructive = false,
}: ConfirmDialogProps) {
  const { colors, typography, spacing, borderRadius, shadows } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View
          style={[
            {
              backgroundColor: colors.surface,
              borderRadius: borderRadius.xl,
              padding: spacing[6],
              width: '85%',
              maxWidth: 360,
              ...shadows.xl,
            },
          ]}
        >
          <Text style={[typography.headingSmall, { color: colors.textPrimary, marginBottom: spacing[2] }]}>
            {title}
          </Text>
          <Text style={[typography.bodyMedium, { color: colors.textSecondary, marginBottom: spacing[6] }]}>
            {message}
          </Text>
          <View style={{ flexDirection: 'row', gap: spacing[3] }}>
            <View style={{ flex: 1 }}>
              <Button
                label={cancelLabel}
                onPress={onCancel}
                variant="secondary"
                fullWidth
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label={confirmLabel}
                onPress={onConfirm}
                variant={destructive ? 'destructive' : 'primary'}
                fullWidth
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
});
