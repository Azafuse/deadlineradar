import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';

export default function LoginScreen() {
  const { signInWithGoogle } = useAuth();
  const { colors } = useTheme();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
      router.replace('/(auth)/onboarding');
    } catch (error: any) {
      Alert.alert('Sign In Failed', error.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={styles.heroSection}>
          <Text style={styles.radar}>📡</Text>
          <Text style={[styles.appName, { color: colors.primary }]}>
            DeadlineRadar
          </Text>
          <Text style={[styles.tagline, { color: colors.textSecondary }]}>
            Never miss a deadline again.{'\n'}We scan your emails so you don't have to.
          </Text>
        </View>

        <View style={styles.features}>
          {[
            { icon: '📧', text: 'Connects to your Gmail' },
            { icon: '🤖', text: 'AI finds every deadline' },
            { icon: '🔔', text: 'Get reminded before it expires' },
          ].map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={[styles.featureText, { color: colors.text }]}>
                {f.text}
              </Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={handleGoogleSignIn}
          disabled={loading}
          style={({ pressed }) => [
            styles.googleBtn,
            {
              backgroundColor: '#fff',
              transform: [{ scale: pressed ? 0.97 : 1 }],
              opacity: loading ? 0.6 : 1,
            },
          ]}
        >
          <Text style={styles.googleIcon}>G</Text>
          <Text style={styles.googleText}>
            {loading ? 'Signing in...' : 'Continue with Google'}
          </Text>
        </Pressable>

        <Text style={[styles.privacy, { color: colors.textMuted }]}>
          We only read your emails to find deadlines.{'\n'}
          Email content is never stored.
        </Text>
      </View>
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
  heroSection: {
    alignItems: 'center',
    marginBottom: 48,
  },
  radar: {
    fontSize: 64,
    marginBottom: 16,
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  tagline: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  features: {
    marginBottom: 48,
    gap: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    fontSize: 24,
  },
  featureText: {
    fontSize: 16,
    fontWeight: '500',
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  googleIcon: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4285F4',
  },
  googleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  privacy: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 24,
    lineHeight: 18,
  },
});
