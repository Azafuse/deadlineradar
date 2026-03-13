import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../stores/authStore';
import { registerForPushNotifications } from '../../lib/notifications';

const STEPS = [
  {
    icon: '📧',
    title: 'Email Connected',
    description:
      'Your Gmail is connected. We only have read-only access — your emails are safe with us.',
  },
  {
    icon: '🔍',
    title: 'Smart Scanning',
    description:
      'Our AI scans your emails to find deadlines: bills, appointments, subscriptions, applications, and more.',
  },
  {
    icon: '🔔',
    title: 'Stay on Track',
    description:
      "Get push notifications before deadlines expire. You'll never miss a payment or appointment again.",
  },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const { colors } = useTheme();
  const router = useRouter();
  const setIsOnboarded = useAuthStore((s) => s.setIsOnboarded);

  const handleNext = async () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      await registerForPushNotifications();
      setIsOnboarded(true);
      router.replace('/(tabs)');
    }
  };

  const currentStep = STEPS[step];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.stepIndicator}>
          {STEPS.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i <= step ? colors.primary : colors.border,
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.icon}>{currentStep.icon}</Text>
          <Text style={[styles.title, { color: colors.text }]}>
            {currentStep.title}
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {currentStep.description}
          </Text>
        </View>

        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [
            styles.button,
            {
              backgroundColor: colors.primary,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          <Text style={styles.buttonText}>
            {step < STEPS.length - 1 ? 'Next' : 'Get Started'}
          </Text>
        </Pressable>

        {step < STEPS.length - 1 && (
          <Pressable
            onPress={() => {
              setIsOnboarded(true);
              router.replace('/(tabs)');
            }}
          >
            <Text style={[styles.skipText, { color: colors.textMuted }]}>
              Skip
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 48,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  card: {
    alignItems: 'center',
    marginBottom: 48,
  },
  icon: {
    fontSize: 72,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  skipText: {
    textAlign: 'center',
    marginTop: 16,
    fontSize: 15,
  },
});
