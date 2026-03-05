import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

const OnlineToggle = ({ isOnline, onToggle }) => {
  return (
    <View style={styles.container}>
      <Text style={[styles.label, isOnline && styles.labelActive]}>
        {isOnline ? '🟢 Đang online' : '🔴 Offline'}
      </Text>
      <Switch
        value={isOnline}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.border, true: COLORS.success }}
        thumbColor={COLORS.surface}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  labelActive: {
    color: COLORS.success,
  },
});

export default OnlineToggle;
