import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

const OrderCard = ({ order, onPress, showAcceptButton = false, onAccept }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return COLORS.warning;
      case 'accepted':
        return COLORS.primary;
      case 'picked_up':
        return COLORS.primaryDark;
      case 'in_transit':
        return COLORS.primaryDark;
      case 'completed':
        return COLORS.success;
      case 'cancelled':
        return COLORS.error;
      default:
        return COLORS.textSecondary;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Chờ nhận';
      case 'accepted':
        return 'Đã nhận';
      case 'picked_up':
        return 'Đã lấy hàng';
      case 'in_transit':
        return 'Đang giao';
      case 'completed':
        return 'Hoàn thành';
      case 'cancelled':
        return 'Đã hủy';
      default:
        return status;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(order)}>
      <View style={styles.header}>
        <Text style={styles.orderId}>Đơn #{order.id}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
          <Text style={styles.statusText}>{getStatusText(order.status)}</Text>
        </View>
      </View>
      <View style={styles.content}>
        <Text style={styles.address} numberOfLines={2}>
          📍 {order.delivery_address}
        </Text>
        <Text style={styles.customer}>👤 {order.customer_name}</Text>
        <Text style={styles.phone}>📞 {order.customer_phone}</Text>
        <Text style={styles.total}>💰 {order.total_amount?.toLocaleString('vi-VN')} đ</Text>
        <Text style={styles.date}>{formatDate(order.created_at)}</Text>
      </View>
      {showAcceptButton && order.status === 'pending' && (
        <TouchableOpacity style={styles.acceptButton} onPress={() => onAccept(order.id)}>
          <Text style={styles.acceptText}>Nhận đơn</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  orderId: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
  },
  statusText: {
    color: COLORS.surface,
    fontSize: FONT_SIZES.caption,
    fontWeight: '600',
  },
  content: {
    gap: SPACING.xs,
  },
  address: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.textSecondary,
  },
  customer: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.textPrimary,
  },
  phone: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.textPrimary,
  },
  total: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.primary,
  },
  date: {
    fontSize: FONT_SIZES.caption,
    color: COLORS.textSecondary,
  },
  acceptButton: {
    backgroundColor: COLORS.success,
    padding: SPACING.sm,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  acceptText: {
    color: COLORS.surface,
    fontWeight: '600',
  },
});

export default OrderCard;
