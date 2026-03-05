import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking } from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';
import Button from '../components/Button';
import { orderService } from '../services/services';
import getStatusSteps from '../utils/helpers';

const OrderDetailScreen = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    fetchOrderDetail();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [orderId]);

  const fetchOrderDetail = async () => {
    try {
      const data = await orderService.getOrderById(orderId);
      setOrder(data);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông tin đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      if (order?.status !== 'completed' && order?.status !== 'cancelled') {
        fetchOrderDetail();
      }
    }, 5000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [order?.status]);

  const handleCancel = () => {
    Alert.alert(
      'Hủy đơn hàng',
      'Bạn có chắc chắn muốn hủy đơn hàng này?',
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Hủy',
          style: 'destructive',
          onPress: async () => {
            try {
              await orderService.cancelOrder(orderId);
              Alert.alert('Thành công', 'Đơn hàng đã được hủy', [
                { text: 'OK', onPress: () => fetchOrderDetail() }
              ]);
            } catch (error) {
              Alert.alert('Lỗi', error.response?.data?.error || 'Không thể hủy đơn hàng');
            }
          },
        },
      ]
    );
  };

  const handleCallDriver = () => {
    if (order?.driver_phone) {
      Linking.openURL(`tel:${order.driver_phone}`);
    }
  };

  const handleTrackOrder = () => {
    navigation.navigate('TrackOrder', { orderId: order.id });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return COLORS.warning;
      case 'accepted':
        return COLORS.primary;
      case 'picked_up':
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
        return 'Chờ tài xế';
      case 'accepted':
        return 'Tài xế đã nhận đơn';
      case 'picked_up':
        return 'Tài xế đã lấy hàng';
      case 'in_transit':
        return 'Đang giao hàng';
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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Không tìm thấy đơn hàng</Text>
      </View>
    );
  }

  const statusSteps = getStatusSteps(order.status);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.statusCard}>
        <Text style={styles.orderId}>Đơn hàng #{order.id}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
          <Text style={styles.statusText}>{getStatusText(order.status)}</Text>
        </View>
      </View>

      <View style={styles.timeline}>
        {statusSteps.map((step, index) => (
          <View key={step.key} style={styles.stepContainer}>
            <View style={styles.step}>
              <View
                style={[
                  styles.stepCircle,
                  step.isCompleted && styles.stepCircleCompleted,
                  step.isCurrent && styles.stepCircleCurrent,
                ]}
              >
                {step.isCompleted && <Text style={styles.checkMark}>✓</Text>}
              </View>
              {index < statusSteps.length - 1 && (
                <View style={[styles.stepLine, step.isCompleted && styles.stepLineCompleted]} />
              )}
            </View>
            <Text style={[styles.stepLabel, step.isCurrent && styles.stepLabelCurrent]}>
              {step.label}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Thông tin giao hàng</Text>
        <Text style={styles.infoText}>📍 {order.delivery_address}</Text>
        {order.notes && <Text style={styles.infoText}>📝 {order.notes}</Text>}
      </View>

      {order.items && order.items.length > 0 && (
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Danh sách sản phẩm</Text>
          {order.items.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <Text style={styles.itemName}>
                {item.quantity}x {item.product_name}
              </Text>
              <Text style={styles.itemPrice}>
                {(item.quantity * item.price).toLocaleString('vi-VN')} đ
              </Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng cộng:</Text>
            <Text style={styles.totalAmount}>
              {order.total_amount.toLocaleString('vi-VN')} đ
            </Text>
          </View>
        </View>
      )}

      {order.driver_name && (
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Thông tin tài xế</Text>
          <Text style={styles.infoText}>🚗 Tên: {order.driver_name}</Text>
          <Text style={styles.infoText}>📞 Số điện thoại: {order.driver_phone}</Text>
          <View style={styles.buttonRow}>
            <Button
              title="📞 Gọi tài xế"
              onPress={handleCallDriver}
              variant="outline"
              style={styles.halfButton}
            />
            <Button
              title="🗺️ Theo dõi"
              onPress={handleTrackOrder}
              style={styles.halfButton}
            />
          </View>
        </View>
      )}

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Thông tin đơn hàng</Text>
        <Text style={styles.infoText}>Ngày tạo: {formatDate(order.created_at)}</Text>
      </View>

      {order.status === 'pending' && (
        <Button title="Hủy đơn hàng" onPress={handleCancel} variant="danger" />
      )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  orderId: {
    fontSize: FONT_SIZES.h3,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
  },
  statusText: {
    color: COLORS.surface,
    fontWeight: '600',
  },
  timeline: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  stepContainer: {
    alignItems: 'center',
    flex: 1,
  },
  step: {
    alignItems: 'center',
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCircleCompleted: {
    backgroundColor: COLORS.success,
  },
  stepCircleCurrent: {
    backgroundColor: COLORS.primary,
  },
  checkMark: {
    color: COLORS.surface,
    fontSize: 12,
    fontWeight: 'bold',
  },
  stepLine: {
    width: 2,
    height: 20,
    backgroundColor: COLORS.border,
    position: 'absolute',
    top: 24,
  },
  stepLineCompleted: {
    backgroundColor: COLORS.success,
  },
  stepLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  stepLabelCurrent: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  infoText: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  itemName: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.textPrimary,
    flex: 1,
  },
  itemPrice: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.textPrimary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
    marginTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalLabel: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  totalAmount: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: COLORS.primary,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  halfButton: {
    flex: 1,
  },
});

export default OrderDetailScreen;
