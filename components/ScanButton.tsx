import React from 'react';
import { Pressable, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface Props {
  onPress: () => void;
  isScanning: boolean;
  label?: string;
}

export function ScanButton({ onPress, isScanning, label = 'Scan Emails' }: Props) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={isScanning}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isScanning ? colors.textMuted : colors.primary,
          transform: [{ scale: pressed && !isScanning ? 0.96 : 1 }],
        },
      ]}
    >
      {isScanning ? (
        <View style={styles.scanningRow}>
          <ActivityIndicator color="#fff" size="small" />
          <Text style={styles.buttonText}>Scanning...</Text>
        </View>
      ) : (
        <Text style={styles.buttonText}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    shadowColor: '#e94560',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  scanningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
