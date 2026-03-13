import React, { useEffect, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface Props {
  targetDate: string;
  style?: object;
}

export function CountdownTimer({ targetDate, style }: Props) {
  const { colors } = useTheme();
  const [timeLeft, setTimeLeft] = useState('');
  const [urgencyColor, setUrgencyColor] = useState(colors.success);

  useEffect(() => {
    const update = () => {
      const now = new Date().getTime();
      const target = new Date(targetDate).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft('Expired');
        setUrgencyColor(colors.error);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (days > 7) {
        setTimeLeft(`${days}d left`);
        setUrgencyColor(colors.success);
      } else if (days > 1) {
        setTimeLeft(`${days}d ${hours}h left`);
        setUrgencyColor(colors.warning);
      } else if (days === 1) {
        setTimeLeft(`1d ${hours}h left`);
        setUrgencyColor(colors.warning);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m left`);
        setUrgencyColor(colors.error);
      } else {
        setTimeLeft(`${minutes}m left`);
        setUrgencyColor(colors.error);
      }
    };

    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <Text style={[styles.timer, { color: urgencyColor }, style]}>
      {timeLeft}
    </Text>
  );
}

const styles = StyleSheet.create({
  timer: {
    fontSize: 13,
    fontWeight: '700',
  },
});
