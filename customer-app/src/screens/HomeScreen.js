import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeText}>Xin chào!</Text>
        <Text style={styles.userName}>{user?.name || 'Khách hàng'}</Text>
      </View>

      <TouchableOpacity 
        style={styles.createOrderButton} 
        onPress={() => navigation.navigate('CreateOrder')}
      >
        <Text style={styles.createOrderIcon}>📦</Text>
        <View style={styles.createOrderContent}>
          <Text style={styles.createOrderText}>Tạo đơn hàng mới</Text>
          <Text style={styles.createOrderSubtext}>Nhanh chóng & tiện lợi</Text>
        </View>
        <Text style={styles.createOrderArrow}>→</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.orderListButton} 
        onPress={() => navigation.navigate('Orders')}
      >
        <Text style={styles.orderListIcon}>📋</Text>
        <View style={styles.orderListContent}>
          <Text style={styles.orderListText}>Danh sách đơn hàng</Text>
          <Text style={styles.orderListSubtext}>Theo dõi & quản lý</Text>
        </View>
        <Text style={styles.orderListArrow}>→</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
  },
  welcomeCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  welcomeText: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
  },
  userName: {
    fontSize: FONT_SIZES.h2,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.xs,
  },
  createOrderButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  createOrderIcon: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  createOrderContent: {
    flex: 1,
  },
  createOrderText: {
    fontSize: FONT_SIZES.h3,
    fontWeight: '600',
    color: COLORS.surface,
  },
  createOrderSubtext: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.surface,
    opacity: 0.8,
  },
  createOrderArrow: {
    fontSize: FONT_SIZES.h2,
    color: COLORS.surface,
  },
  orderListButton: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  orderListIcon: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  orderListContent: {
    flex: 1,
  },
  orderListText: {
    fontSize: FONT_SIZES.h3,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  orderListSubtext: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.textSecondary,
  },
  orderListArrow: {
    fontSize: FONT_SIZES.h2,
    color: COLORS.textSecondary,
  },
});

export default HomeScreen;
